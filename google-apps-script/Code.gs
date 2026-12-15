const CONFIG = {
  sender: "raj.man.anusha@gmail.com",
  fallbackRecipient: "rajendra.singh1@industowers.com",
  recipientsByCountry: {
    Uganda: ["rajendra.singh1@industowers.com", "Qesh.uganda@industowers.com"],
    Zambia: ["rajiv.nair@industowers.com"],
    Nigeria: ["Shazad.husain1@industowers.com"]
  },
  storageFolderName: "Civil Checksheet Submissions",
  registerName: "Civil Checksheet Submission Register",
  auditTrackerName: "Audit Tracker",
  indusIdTrackerName: "Indus ID Tracker",
  appOrigins: ["https://rajmananusha-sudo.github.io"]
};

const EMAIL_QUEUE_HANDLER = "processQueuedEmails";
const EMAIL_QUEUE_RETRY_DELAY_MS = 24 * 60 * 60 * 1000;

const AUDIT_TRACKER_HEADERS = [
  "Request ID", "Submitted At (EAT)", "Inspection Date", "Start Time", "End Time",
  "Inspection Engineer", "Quality Agency", "Build Partner", "Site Name", "Site ID",
  "Indus ID", "Country", "Checksheet Name", "Total Checkpoints", "Completed Checkpoints",
  "Pending Checkpoints", "Completion %", "Email Recipients", "Drive Folder URL", "PDF Name", "PDF URL",
  "Checklist Catalog JSON"
];

const INDUS_TRACKER_HEADERS = [
  "Indus ID", "Country", "Site Name", "Build Partner", "Latest Inspection Date",
  "Latest Submission (EAT)", "Overall Checkpoint Completion %", "Completed Checkpoints",
  "Pending Checkpoints", "Total Checkpoints", "Drive Folder URL"
];

const DEFAULT_CHECKLIST_CATALOG = [
  "Civil Installation (C-2) Stage Audit Check Sheet",
  "DG / OD Installation (C-3) Stage Audit Check Sheet",
  "Boundary wall/Fencing C4 stage Acceptance Checksheet",
  "Diesel Generator Acceptance Checksheet",
  "Electrical and Earthing Acceptance Checksheet",
  "Site Inventory Report",
  "Li-ion Acceptance Checksheet",
  "Roof Top Pole site Acceptance Checksheet",
  "Site Electrification Acceptance Checksheet",
  "SMPS Acceptance Check Sheet",
  "Solar string and MPPT Acceptance Checksheet",
  "SPS/ATS Acceptance Checksheet",
  "T-1 Stage: Tower Installation Audit Report",
  "RFAI Checklist",
  "RFAI Document Checklist",
  "RFAI Snags Checklist",
  "Rebound Hammer Checklist",
  "Curing Compliance Checklist",
  "Site Kick Off Form Indus Infra Uganda Limited",
  "Height Work Permit (For Group Working Only)",
  "Electrical Work Permit",
  "Excavation, Piling & Other Below Ground Level Work Permit",
  "Airtel HOTO Checklist"
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Bridge")
    .setTitle("Checksheet submission bridge")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitReport(request) {
  validateRequest_(request);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const settings = getStorageSettings_();
    const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
    spreadsheet.setSpreadsheetTimeZone("Africa/Kampala");
    const register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
    const trackers = ensureTrackerSheets_(spreadsheet);
    const detail = request.record || {};
    const indusId = String(detail.indusId || "").trim().toUpperCase();
    const country = String(detail.country || "").trim();
    const territory = resolveTerritory_(indusId, country);
    const recipients = resolveRecipients_(indusId, country);
    const reportFolder = getIndusFolder_(settings.folderId, territory, indusId);

    let rowNumber = findRequestRow_(register, request.requestId);
    let fileId = rowNumber ? String(register.getRange(rowNumber, 11).getValue() || "") : "";
    let file = fileId ? DriveApp.getFileById(fileId) : null;

    if (!file) {
      const pdfBytes = Utilities.base64Decode(request.pdfBase64);
      const pdf = Utilities.newBlob(pdfBytes, "application/pdf", request.fileName);
      file = reportFolder.createFile(pdf);
      fileId = file.getId();
    }

    const fileUrl = file.getUrl();
    const folderUrl = reportFolder.getUrl();
    const sizeMb = file.getSize() / (1024 * 1024);
    const attachPdf = sizeMb <= 20;
    if (!attachPdf) recipients.forEach((email) => file.addViewer(email));

    const subject = `Checksheet submitted: ${request.fileName.replace(/\.pdf$/i, "")}`;
    const body = [
      "A checksheet was submitted from Civil Checksheet Studio.",
      "",
      `Indus ID: ${indusId}`,
      `Country: ${country}`,
      `Site: ${detail.siteName || "-"}`,
      `Checksheet: ${detail.checklistName || "-"}`,
      `Submitted by: ${detail.auditEngineer || "-"}`,
      `Completion: ${formatPercent_(detail.completionPercent)} (${detail.completedCheckpoints || 0}/${detail.totalCheckpoints || 0})`,
      `Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Africa/Kampala" })}`,
      attachPdf ? "The PDF report is attached." : `The PDF is stored in Drive: ${fileUrl}`
    ].join("\n");

    if (rowNumber && register.getRange(rowNumber, 10).getValue() === "Email sent") {
      upsertAuditTracker_(trackers.audit, request, file, recipients, folderUrl);
      rebuildIndusIdTracker_(trackers.audit, trackers.indus, settings.folderId);
      return { success: true, emailSent: true, fileName: file.getName(), fileUrl, folderUrl, recipients };
    }

    const mailOptions = { name: "Civil Checksheet Studio" };
    if (attachPdf) mailOptions.attachments = [file.getBlob().setName(request.fileName)];
    writeRegisterRow_(register, request, file, rowNumber, "Email queued");
    if (!rowNumber) rowNumber = register.getLastRow();
    upsertAuditTracker_(trackers.audit, request, file, recipients, folderUrl);
    rebuildIndusIdTracker_(trackers.audit, trackers.indus, settings.folderId);

    try {
      if (MailApp.getRemainingDailyQuota() < recipients.length) {
        throw new Error("Daily email recipient quota reached.");
      }
      MailApp.sendEmail(recipients.join(","), subject, body, mailOptions);
      register.getRange(rowNumber, 10).setValue("Email sent");
      return { success: true, emailSent: true, fileName: file.getName(), fileUrl, folderUrl, recipients };
    } catch (emailError) {
      register.getRange(rowNumber, 10).setValue(`Email queued: ${String(emailError.message || emailError).slice(0, 140)}`);
      let retryScheduled = false;
      try {
        scheduleQueuedEmailRetry_();
        retryScheduled = true;
      } catch (scheduleError) {
        console.error(`Could not schedule email retry: ${scheduleError.message || scheduleError}`);
      }
      return {
        success: true,
        emailSent: false,
        emailQueued: true,
        retryScheduled,
        message: retryScheduled
          ? "PDF saved. Email is queued for automatic retry after the daily sending limit resets."
          : "PDF saved. Email is queued; automatic retry setup needs owner authorization.",
        fileName: file.getName(),
        fileUrl,
        folderUrl,
        recipients
      };
    }
  } catch (error) {
    throw new Error(`Submission could not be completed: ${error.message || error}`);
  } finally {
    lock.releaseLock();
  }
}

function installQueuedEmailRetry() {
  // Accessing triggers prompts for the approved script.scriptapp scope.
  ScriptApp.getProjectTriggers();
  const settings = getStorageSettings_();
  const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
  const register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
  if (!hasQueuedEmails_(register)) return "No queued email reports need a retry trigger.";
  scheduleQueuedEmailRetry_();
  return "Automatic retry scheduled for queued email reports.";
}

function processQueuedEmails() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === EMAIL_QUEUE_HANDLER)
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    scheduleQueuedEmailRetry_();
    return;
  }

  let register = null;
  try {
    const settings = getStorageSettings_();
    const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
    register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
    const audit = spreadsheet.getSheetByName(CONFIG.auditTrackerName);
    const lastRow = register.getLastRow();

    for (let rowNumber = 2; rowNumber <= lastRow; rowNumber += 1) {
      const row = register.getRange(rowNumber, 1, 1, 12).getValues()[0];
      if (!/^Email queued\b/i.test(String(row[9] || ""))) continue;

      const auditRowNumber = audit && findTrackerRow_(audit, String(row[0] || ""), 1);
      if (!auditRowNumber) {
        register.getRange(rowNumber, 10).setValue("Email needs retry from app");
        continue;
      }

      const details = audit.getRange(auditRowNumber, 1, 1, AUDIT_TRACKER_HEADERS.length).getValues()[0];
      const recipients = String(details[17] || "").split(",").map((email) => email.trim()).filter(Boolean);
      if (!recipients.length) {
        register.getRange(rowNumber, 10).setValue("Email failed: no recipients in tracker");
        continue;
      }
      if (MailApp.getRemainingDailyQuota() < recipients.length) {
        register.getRange(rowNumber, 10).setValue("Email queued: waiting for daily email quota");
        scheduleQueuedEmailRetry_();
        return;
      }

      const file = DriveApp.getFileById(String(row[10] || ""));
      const attachPdf = file.getSize() <= 20 * 1024 * 1024;
      if (!attachPdf) recipients.forEach((email) => file.addViewer(email));
      const fileName = String(row[6] || file.getName());
      const subject = `Checksheet submitted: ${fileName.replace(/\.pdf$/i, "")}`;
      const body = [
        "A checksheet was submitted from Civil Checksheet Studio.",
        "",
        `Indus ID: ${details[10] || row[2] || "-"}`,
        `Country: ${details[11] || "-"}`,
        `Site: ${details[8] || row[3] || "-"}`,
        `Checksheet: ${details[12] || row[4] || "-"}`,
        `Submitted by: ${details[5] || row[5] || "-"}`,
        `Completion: ${formatPercent_(details[16])} (${details[14] || 0}/${details[13] || 0})`,
        `Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Africa/Kampala" })}`,
        attachPdf ? "The PDF report is attached." : `The PDF is stored in Drive: ${file.getUrl()}`
      ].join("\n");
      const mailOptions = { name: "Civil Checksheet Studio" };
      if (attachPdf) mailOptions.attachments = [file.getBlob().setName(fileName)];

      try {
        MailApp.sendEmail(recipients.join(","), subject, body, mailOptions);
        register.getRange(rowNumber, 10).setValue("Email sent");
      } catch (emailError) {
        register.getRange(rowNumber, 10).setValue(`Email queued: ${String(emailError.message || emailError).slice(0, 140)}`);
        scheduleQueuedEmailRetry_();
        return;
      }
    }

    if (hasQueuedEmails_(register)) scheduleQueuedEmailRetry_();
  } catch (error) {
    if (register && hasQueuedEmails_(register)) scheduleQueuedEmailRetry_();
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function scheduleQueuedEmailRetry_() {
  const alreadyScheduled = ScriptApp.getProjectTriggers()
    .some((trigger) => trigger.getHandlerFunction() === EMAIL_QUEUE_HANDLER);
  if (alreadyScheduled) return;
  ScriptApp.newTrigger(EMAIL_QUEUE_HANDLER)
    .timeBased()
    .after(EMAIL_QUEUE_RETRY_DELAY_MS)
    .create();
}

function hasQueuedEmails_(register) {
  const lastRow = register.getLastRow();
  if (lastRow < 2) return false;
  return register.getRange(2, 10, lastRow - 1, 1).getValues()
    .some(([status]) => /^Email queued\b/i.test(String(status || "")));
}

function initializeChecksheetStorage() {
  const result = setupStorage_();
  const settings = getStorageSettings_();
  const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
  const trackers = ensureTrackerSheets_(spreadsheet);
  rebuildIndusIdTracker_(trackers.audit, trackers.indus, settings.folderId);
  return result;
}

function setupStorage_() {
  const properties = PropertiesService.getScriptProperties();
  let folderId = properties.getProperty("CHECKSHEET_FOLDER_ID");
  let sheetId = properties.getProperty("CHECKSHEET_REGISTER_ID");
  if (!folderId) folderId = DriveApp.createFolder(CONFIG.storageFolderName).getId();
  if (!sheetId) {
    const spreadsheet = SpreadsheetApp.create(CONFIG.registerName);
    const register = spreadsheet.getSheets()[0];
    register.setName("Submissions");
    register.appendRow([
      "Request ID", "Submitted At (EAT)", "Indus ID", "Site Name", "Checksheet", "Audit Engineer",
      "PDF File", "PDF URL", "Data File URL", "Email Status", "PDF File ID", "Data File ID"
    ]);
    DriveApp.getFileById(spreadsheet.getId()).moveTo(DriveApp.getFolderById(folderId));
    sheetId = spreadsheet.getId();
  }
  properties.setProperties({ CHECKSHEET_FOLDER_ID: folderId, CHECKSHEET_REGISTER_ID: sheetId });
  const spreadsheet = SpreadsheetApp.openById(sheetId);
  spreadsheet.setSpreadsheetTimeZone("Africa/Kampala");
  ensureTrackerSheets_(spreadsheet);
  return { folderUrl: DriveApp.getFolderById(folderId).getUrl(), registerUrl: spreadsheet.getUrl() };
}

function getStorageSettings_() {
  const properties = PropertiesService.getScriptProperties();
  const folderId = properties.getProperty("CHECKSHEET_FOLDER_ID");
  const sheetId = properties.getProperty("CHECKSHEET_REGISTER_ID");
  if (!folderId || !sheetId) throw new Error("Storage is not initialized. Run setupStorage_ once from the script editor.");
  return { folderId, sheetId };
}

function validateRequest_(request) {
  if (!request || typeof request !== "object") throw new Error("Missing submission data.");
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(String(request.requestId || ""))) throw new Error("Invalid submission reference.");
  if (!/^[^\\/:*?\"<>|\r\n]{1,300}\.pdf$/i.test(String(request.fileName || ""))) throw new Error("Invalid PDF filename.");
  if (typeof request.pdfBase64 !== "string" || request.pdfBase64.length < 100) throw new Error("The PDF file is missing or invalid.");
  if (request.pdfBase64.length > 62000000) throw new Error("This report is too large to upload. Reduce the number of photos and try again.");
  if (!request.record || !request.record.checklistName) throw new Error("Missing checksheet details.");
  if (!/^(UG|ZM|NG)-\d{7}$/.test(String(request.record.indusId || "").trim().toUpperCase())) {
    throw new Error("Indus ID must use UG-, ZM-, or NG- followed by exactly 7 digits.");
  }
  if (!["Uganda", "Zambia", "Nigeria"].includes(String(request.record.country || "").trim())) {
    throw new Error("Select Uganda, Zambia, or Nigeria as the Country.");
  }
  if (JSON.stringify(request.record).length > 2000000) throw new Error("The checklist data is too large to submit.");
}

function resolveTerritory_(indusId, country) {
  const idCountry = countryFromIndusId_(indusId);
  const selectedCountry = normalizeCountry_(country);
  return idCountry || selectedCountry || "Others";
}

function resolveRecipients_(indusId, country) {
  const idCountry = countryFromIndusId_(indusId);
  const selectedCountry = normalizeCountry_(country);
  if (idCountry && selectedCountry && idCountry === selectedCountry) {
    return CONFIG.recipientsByCountry[selectedCountry].slice();
  }
  return [CONFIG.fallbackRecipient];
}

function countryFromIndusId_(indusId) {
  const prefix = String(indusId || "").trim().toUpperCase().slice(0, 2);
  return ({ UG: "Uganda", ZM: "Zambia", NG: "Nigeria" })[prefix] || "";
}

function normalizeCountry_(country) {
  const value = String(country || "").trim().toLowerCase();
  return ({ uganda: "Uganda", zambia: "Zambia", nigeria: "Nigeria" })[value] || "";
}

function getIndusFolder_(rootFolderId, territory, indusId) {
  const root = DriveApp.getFolderById(rootFolderId);
  const countryFolder = getOrCreateFolder_(root, territory);
  return getOrCreateFolder_(countryFolder, indusId);
}

function getOrCreateFolder_(parent, name) {
  const folders = parent.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parent.createFolder(name);
}

function ensureTrackerSheets_(spreadsheet) {
  let audit = spreadsheet.getSheetByName(CONFIG.auditTrackerName);
  if (!audit) audit = spreadsheet.insertSheet(CONFIG.auditTrackerName);
  setHeaders_(audit, AUDIT_TRACKER_HEADERS);
  let indus = spreadsheet.getSheetByName(CONFIG.indusIdTrackerName);
  if (!indus) indus = spreadsheet.insertSheet(CONFIG.indusIdTrackerName);
  setHeaders_(indus, INDUS_TRACKER_HEADERS);
  return { audit, indus };
}

function setHeaders_(sheet, headers) {
  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  if (current.join("\u001f") !== headers.join("\u001f")) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
}

function upsertAuditTracker_(sheet, request, file, recipients, folderUrl) {
  const detail = request.record || {};
  const rowNumber = findTrackerRow_(sheet, request.requestId, 1);
  const row = [
    safeCell_(request.requestId), new Date(), safeCell_(recordValue_(detail, "inspectionDate", ["inspectionDate", "audit_date", "date_of_audit", "date_of_inspection", "inspection_date"])),
    safeCell_(recordValue_(detail, "inspectionStartTime", ["audit_start_time"])),
    safeCell_(recordValue_(detail, "inspectionEndTime", ["audit_end_time"])),
    safeCell_(recordValue_(detail, "auditEngineer", ["audit_engineer", "auditor"])),
    safeCell_(recordValue_(detail, "qualityAgency", ["quality_agency", "quality_audit_agency"])),
    safeCell_(recordValue_(detail, "buildPartner", ["build_partner", "tsp_name", "partner_name"])),
    safeCell_(recordValue_(detail, "siteName", ["site_name", "work_location", "site_name_address"])),
    safeCell_(recordValue_(detail, "siteId", ["site_id", "site_id_name", "opco_site_id", "opco_id"])),
    safeCell_(detail.indusId || ""), safeCell_(recordValue_(detail, "country", ["country", "country_circle"])),
    safeCell_(detail.checklistName || ""), finiteNumber_(detail.totalCheckpoints), finiteNumber_(detail.completedCheckpoints),
    finiteNumber_(detail.pendingCheckpoints), finiteNumber_(detail.completionPercent), safeCell_(recipients.join(", ")),
    safeCell_(folderUrl), safeCell_(file.getName()), safeCell_(file.getUrl()),
    JSON.stringify(normalizeChecklistCatalog_(detail.availableChecklists))
  ];
  const savedRow = rowNumber || sheet.getLastRow() + 1;
  sheet.getRange(savedRow, 1, 1, row.length).setValues([row]);
  sheet.getRange(savedRow, 17).setNumberFormat('0.00"%"');
}

function rebuildIndusIdTracker_(audit, tracker, rootFolderId) {
  const lastRow = audit.getLastRow();
  const records = lastRow > 1 ? audit.getRange(2, 1, lastRow - 1, AUDIT_TRACKER_HEADERS.length).getValues() : [];
  const byId = {};
  const catalog = new Map();
  DEFAULT_CHECKLIST_CATALOG.forEach((name) => addChecklistToCatalog_(catalog, name));
  records.forEach((row) => {
    const indusId = String(row[10] || "").trim().toUpperCase();
    const checklist = String(row[12] || "").trim();
    normalizeChecklistCatalog_(row[AUDIT_TRACKER_HEADERS.length - 1]).forEach((name) => addChecklistToCatalog_(catalog, name));
    addChecklistToCatalog_(catalog, checklist);
    if (!indusId || !checklist) return;
    if (!byId[indusId]) byId[indusId] = { latest: row, checklists: {} };
    const group = byId[indusId];
    if (dateValue_(row[1]) >= dateValue_(group.latest[1])) group.latest = row;
    const key = checklistKey_(checklist);
    if (!group.checklists[key] || dateValue_(row[1]) >= dateValue_(group.checklists[key][1])) group.checklists[key] = row;
  });

  const checklistNames = Array.from(catalog.values());
  const headers = [...INDUS_TRACKER_HEADERS, ...checklistNames];
  setHeaders_(tracker, headers);
  const output = Object.keys(byId).sort().map((indusId) => {
    const group = byId[indusId];
    const latest = group.latest;
    const checksheets = Object.values(group.checklists);
    const total = checksheets.reduce((sum, row) => sum + finiteNumber_(row[13]), 0);
    const completed = checksheets.reduce((sum, row) => sum + finiteNumber_(row[14]), 0);
    const pending = Math.max(0, total - completed);
    const folder = getIndusFolder_(rootFolderId, resolveTerritory_(indusId, latest[11]), indusId);
    const summary = [
      safeCell_(indusId), safeCell_(latest[11]), safeCell_(latest[8]), safeCell_(latest[7]),
      safeCell_(latest[2]), latest[1], total ? formatPercent_(completed * 100 / total) : "0.00%",
      completed, pending, total, safeCell_(folder.getUrl())
    ];
    return summary.concat(checklistNames.map((name) => group.checklists[checklistKey_(name)] ? "Completed" : "Pending"));
  });

  const existingRows = tracker.getLastRow();
  const clearWidth = Math.max(tracker.getLastColumn(), headers.length);
  if (existingRows > 1) tracker.getRange(2, 1, existingRows - 1, clearWidth).clearContent();
  if (output.length) tracker.getRange(2, 1, output.length, headers.length).setValues(output);
}

function normalizeChecklistCatalog_(value) {
  let entries = value;
  if (typeof entries === "string") {
    try { entries = JSON.parse(entries); } catch { entries = []; }
  }
  if (!Array.isArray(entries)) return [];
  return entries.map((entry) => typeof entry === "string" ? entry : entry && entry.name).filter(Boolean).map((name) => String(name).trim());
}

function checklistKey_(name) {
  return String(name || "").trim().toLocaleLowerCase();
}

function addChecklistToCatalog_(catalog, name) {
  const label = String(name || "").trim();
  const key = checklistKey_(label);
  if (key && !catalog.has(key)) catalog.set(key, label);
}

function recordValue_(record, key, metaAliases) {
  if (record[key] != null && String(record[key]).trim()) return record[key];
  const meta = record.meta || {};
  for (let index = 0; index < metaAliases.length; index += 1) {
    const value = meta[metaAliases[index]];
    if (value != null && typeof value !== "object" && String(value).trim()) return value;
  }
  const fields = record.templateSnapshot && record.templateSnapshot.siteFields || [];
  const aliases = metaAliases.map((value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " "));
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index];
    const identity = `${field.id || ""} ${field.label || ""}`.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!aliases.some((alias) => identity === alias || identity.includes(alias))) continue;
    const value = meta[field.id];
    if (value != null && typeof value !== "object" && String(value).trim()) return value;
  }
  return "";
}

function findRequestRow_(sheet, requestId) {
  if (sheet.getLastRow() < 2) return 0;
  const match = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).createTextFinder(requestId).matchEntireCell(true).findNext();
  return match ? match.getRow() : 0;
}

function findTrackerRow_(sheet, requestId, column) {
  if (sheet.getLastRow() < 2) return 0;
  const match = sheet.getRange(2, column, sheet.getLastRow() - 1, 1).createTextFinder(requestId).matchEntireCell(true).findNext();
  return match ? match.getRow() : 0;
}

function writeRegisterRow_(sheet, request, pdfFile, rowNumber, emailStatus) {
  const record = request.record || {};
  const row = [
    request.requestId, new Date(), safeCell_(record.indusId || ""), safeCell_(record.siteName || ""),
    safeCell_(record.checklistName || ""), safeCell_(record.auditEngineer || ""), pdfFile.getName(), pdfFile.getUrl(),
    "", emailStatus, pdfFile.getId(), ""
  ];
  if (rowNumber) sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
}

function safeCell_(value) {
  if (value == null) return "";
  const text = String(value);
  return /^[=+@-]/.test(text) ? `'${text}` : text;
}

function finiteNumber_(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatPercent_(value) {
  return `${finiteNumber_(value).toFixed(2)}%`;
}

function dateValue_(value) {
  const time = value instanceof Date ? value.getTime() : new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}
