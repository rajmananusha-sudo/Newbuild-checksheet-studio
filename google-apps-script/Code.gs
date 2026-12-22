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
  snagTrackerName: "Snag Tracker",
  appOrigins: ["https://rajmananusha-sudo.github.io"]
};

const EMAIL_QUEUE_HANDLER = "processQueuedEmails";
const EMAIL_QUEUE_RETRY_DELAY_MS = 24 * 60 * 60 * 1000;
const EMAIL_RETRY_BASE_DELAY_MS = 60 * 60 * 1000;
const EMAIL_QUEUE_NEXT_AT_PROPERTY = "EMAIL_QUEUE_NEXT_AT";
const EMAIL_REGISTER_HEADERS = ["Email Attempts", "Last Email Error", "Last Email Attempt (EAT)"];
const EMAIL_PAUSED_ID_PREFIXES = new Set(["ZM", "NG"]);
const EMAIL_PAUSE_STATUS = "Email held: Zambia/Nigeria sending is paused (ZM/NG).";
const PTW_CHECKLIST_NAMES = {
  Excavation: "Excavation, Piling & Other Below Ground Level Work Permit",
  Height: "Height Work Permit (For Group Working Only)",
  Electrical: "Electrical Work Permit"
};
const PTW_LOOKUP_BUDGET_MS = 22000;
const PTW_MAX_CANDIDATES = 8;
const PTW_CACHE_TTL_SECONDS = 120;
const PTW_CACHE_MAX_BYTES = 90000;
const PTW_API_KEY_DEFAULT = "ia_ptw_e966845065edf927e2f43a60df5a6155";
const MAIL_RELAY_KEY_DEFAULT = "ia_relay_4100c274d75c9c36c561258fb6df6217162f60c3";
const EMAIL_RELAY_URLS_PROPERTY = "EMAIL_RELAY_URLS";
const MAIL_RELAY_KEY_PROPERTY = "MAIL_RELAY_KEY";

const AUDIT_TRACKER_HEADERS = [
  "Request ID", "Submitted At (EAT)", "Inspection Date", "Start Time", "End Time",
  "Inspection Engineer", "Quality Agency", "Build Partner", "Site Name", "Site ID",
  "Indus ID", "Country", "Checksheet Name", "Total Checkpoints", "Completed Checkpoints",
  "Pending Checkpoints", "Completion %", "Email Recipients", "Drive Folder URL", "PDF Name", "PDF URL",
  "Checklist Catalog JSON", "Information Fields", "Photo Count", "PTW Number", "Storage Status"
];

const INDUS_TRACKER_HEADERS = [
  "Indus ID", "Country", "Site Name", "Build Partner", "Latest Inspection Date",
  "Latest Submission (EAT)", "Overall Checkpoint Completion %", "Completed Checkpoints",
  "Pending Checkpoints", "Total Checkpoints", "Drive Folder URL"
];

const SNAG_TRACKER_HEADERS = [
  "Request ID", "Submitted At (EAT)", "Inspection Date", "Indus ID", "Country",
  "Site ID", "Site Name", "Build Partner", "Partner Supervisor", "Quality Agency",
  "Inspection Engineer", "Snag No.", "Snag Point / Description", "Status",
  "Remarks", "PDF URL", "Drive Folder URL", "Storage Status"
];

const DEFAULT_CHECKLIST_CATALOG = [
  "Foundation casting C2 Checksheet",
  "C-3 Checksheet (Earthing and DG/BTS pad)",
  "Boundary wall/Fencing C4 stage Acceptance Checksheet",
  "Diesel Generator Acceptance Checksheet",
  "Electrical and Earthing Acceptance Checksheet",
  "Site Inventory Report",
  "Li-ion BB Checksheet",
  "Roof Top Pole site Acceptance Checksheet",
  "Site Electrification Acceptance Checksheet",
  "SMPS Acceptance Check Sheet",
  "Solar string and MPPT Acceptance Checksheet",
  "SPS/ATS/DG AMF Panel Checksheet",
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

function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (String(params.action || "") === "ptws") {
    return handlePtwLookupJson_(params);
  }
  return HtmlService.createHtmlOutputFromFile("Bridge")
    .setTitle("Checksheet submission bridge")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function handlePtwLookupJson_(params) {
  try {
    if (!isValidPtwApiKey_(params.key)) {
      return jsonResponse_({ success: false, error: "Unauthorized PTW lookup request." });
    }
    const result = fetchLatestPtwReports(params.indusId, params.activity);
    return jsonResponse_({ success: true, result });
  } catch (error) {
    return jsonResponse_({
      success: false,
      error: String(error && error.message ? error.message : error || "PTW records could not be loaded.")
    });
  }
}

function isValidPtwApiKey_(provided) {
  const expected = String(PropertiesService.getScriptProperties().getProperty("PTW_API_KEY") || PTW_API_KEY_DEFAULT || "").trim();
  const actual = String(provided || "").trim();
  if (!expected || actual.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < expected.length; index += 1) {
    diff |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  }
  return diff === 0;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function fetchLatestPtwReports(indusId, activity) {
  const startedAt = Date.now();
  const normalizedId = String(indusId || "").trim().toUpperCase();
  const activityKey = String(activity || "");
  const checklistName = PTW_CHECKLIST_NAMES[activityKey];
  if (!/^(UG|ZM|NG)-\d{7}$/.test(normalizedId)) throw new Error("Enter a valid Indus ID before loading PTW records.");
  if (!checklistName) throw new Error("Unsupported PTW activity.");

  const cacheKey = ptwCacheKey_(normalizedId, activityKey);
  try {
    const cachedRaw = CacheService.getScriptCache().get(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached && Array.isArray(cached.reports)) return { ...cached, cached: true };
    }
  } catch (cacheReadError) {
    console.warn(`PTW cache read skipped: ${cacheReadError.message || cacheReadError}`);
  }

  const settings = getStorageSettings_();
  const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
  const audit = spreadsheet.getSheetByName(CONFIG.auditTrackerName);
  if (!audit || audit.getLastRow() < 2) return { indusId: normalizedId, activity: activityKey, reports: [] };

  const ptwIndex = AUDIT_TRACKER_HEADERS.indexOf("PTW Number");
  const storageIndex = AUDIT_TRACKER_HEADERS.indexOf("Storage Status");
  const rows = audit.getRange(2, 1, audit.getLastRow() - 1, AUDIT_TRACKER_HEADERS.length).getValues();
  const targetChecklistKey = checklistKey_(checklistName);
  const candidates = rows.map((row) => ({ row, submittedAt: dateValue_(row[1]) }))
    .filter(({ row }) => {
      if (String(row[10] || "").trim().toUpperCase() !== normalizedId) return false;
      if (checklistKey_(row[12]) !== targetChecklistKey) return false;
      if (String(row[storageIndex] || "").toLowerCase() === "archived") return false;
      return Boolean(normalizePtwNumber_(row[ptwIndex]));
    })
    .sort((left, right) => right.submittedAt - left.submittedAt);

  if (!candidates.length) {
    const emptyResult = { indusId: normalizedId, activity: activityKey, reports: [] };
    writePtwCache_(cacheKey, emptyResult);
    return emptyResult;
  }

  const indusFolderIds = findExistingIndusFolderIds_(settings.folderId, normalizedId);
  if (!indusFolderIds.length) {
    return {
      indusId: normalizedId,
      activity: activityKey,
      reports: [],
      skippedCount: candidates.length,
      timedOut: false,
      skipReasons: [{ reason: "indus-folder-not-found", candidateCount: candidates.length }]
    };
  }
  const allowedFolderSet = new Set(indusFolderIds);

  let registerPdfIdMap = null;
  const getRegisterPdfIdMap = () => {
    if (registerPdfIdMap) return registerPdfIdMap;
    registerPdfIdMap = new Map();
    const register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
    if (!register || register.getLastRow() < 2) return registerPdfIdMap;
    const regRows = register.getRange(2, 1, register.getLastRow() - 1, 11).getValues();
    regRows.forEach((regRow) => {
      const reqId = String(regRow[0] || "").trim();
      const pdfId = String(regRow[10] || "").trim();
      if (reqId && pdfId) registerPdfIdMap.set(reqId, pdfId);
    });
    return registerPdfIdMap;
  };

  let folderPdfIndex = null;
  const getFolderPdfIndex = () => {
    if (folderPdfIndex) return folderPdfIndex;
    folderPdfIndex = [];
    indusFolderIds.forEach((folderId) => {
      try {
        const folder = DriveApp.getFolderById(folderId);
        const files = folder.getFilesByType(MimeType.PDF);
        while (files.hasNext()) {
          const candidateFile = files.next();
          if (candidateFile.isTrashed()) continue;
          const fileName = candidateFile.getName();
          folderPdfIndex.push({
            file: candidateFile,
            name: fileName,
            normName: normalizeFilenameKey_(fileName),
            updatedMs: candidateFile.getLastUpdated().getTime()
          });
        }
      } catch (folderError) {
        console.warn(`Could not list PDFs in folder ${folderId}: ${folderError.message || folderError}`);
      }
    });
    folderPdfIndex.sort((left, right) => right.updatedMs - left.updatedMs);
    return folderPdfIndex;
  };

  const findActiveReplacementPdf = (ptwNumber, trackerFileName) => {
    const index = getFolderPdfIndex();
    if (!index.length) return null;
    const ptwToken = ptwFilenameToken_(ptwNumber);
    const exactTrackerName = String(trackerFileName || "").trim().toLowerCase();
    if (exactTrackerName) {
      const exactMatch = index.find((entry) => entry.name.toLowerCase() === exactTrackerName);
      if (exactMatch) return exactMatch;
    }
    if (ptwToken) {
      const tokenMatch = index.find((entry) => entry.normName.includes(ptwToken));
      if (tokenMatch) return tokenMatch;
    }
    return null;
  };

  const seenNumbers = new Set();
  const reports = [];
  const skipReasons = [];
  let checkedCount = 0;
  let skippedCount = 0;
  let timedOut = false;

  for (let index = 0; index < candidates.length; index += 1) {
    if (reports.length >= 2) break;
    if (checkedCount >= PTW_MAX_CANDIDATES || Date.now() - startedAt > PTW_LOOKUP_BUDGET_MS) {
      timedOut = true;
      break;
    }
    const { row, submittedAt } = candidates[index];
    const ptwNumber = normalizePtwNumber_(row[ptwIndex]);
    const trackerFileName = String(row[19] || "").trim();
    if (!ptwNumber || seenNumbers.has(ptwNumber)) continue;

    let file = null;
    let effectiveSubmittedAt = submittedAt;
    let fileId = extractDriveFileId_(row[20]);
    if (!fileId) fileId = getRegisterPdfIdMap().get(String(row[0] || "").trim()) || "";

    checkedCount += 1;
    let initialSkipReason = fileId ? "" : "no-file-id";
    if (fileId) {
      try {
        const candidateFile = DriveApp.getFileById(fileId);
        if (candidateFile.isTrashed()) {
          initialSkipReason = "trashed";
        } else if (candidateFile.getMimeType() !== MimeType.PDF) {
          initialSkipReason = "not-pdf";
        } else if (!fileIsInAllowedFolders_(candidateFile, allowedFolderSet)) {
          initialSkipReason = "wrong-folder";
        } else {
          file = candidateFile;
        }
      } catch (lookupError) {
        initialSkipReason = "error";
        console.warn(`Could not open stored PTW ${ptwNumber}: ${lookupError.message || lookupError}`);
      }
    }

    // PTW Automation replaces updated PDFs by trashing the prior copy and uploading
    // a fresh PDF with the same filename/PTW token into the same Indus ID folder.
    if (!file) {
      const replacement = findActiveReplacementPdf(ptwNumber, trackerFileName);
      if (replacement) {
        file = replacement.file;
        effectiveSubmittedAt = replacement.updatedMs || submittedAt;
      } else {
        skippedCount += 1;
        skipReasons.push({ ptwNumber, reason: initialSkipReason || "missing" });
        continue;
      }
    }

    try {
      const thumbnail = getPtwPdfThumbnailWithRetry_(file);
      if (!thumbnail) {
        skippedCount += 1;
        skipReasons.push({ ptwNumber, reason: "no-thumbnail" });
        continue;
      }
      seenNumbers.add(ptwNumber);
      reports.push({
        ptwNumber,
        fileName: file.getName(),
        submittedAt: effectiveSubmittedAt ? new Date(effectiveSubmittedAt).toISOString() : "",
        previewMimeType: thumbnail.getContentType() || "image/jpeg",
        previewBase64: Utilities.base64Encode(thumbnail.getBytes())
      });
    } catch (error) {
      skippedCount += 1;
      skipReasons.push({ ptwNumber, reason: "error", message: String(error.message || error).slice(0, 120) });
      console.warn(`Could not load PTW preview ${ptwNumber}: ${error.message || error}`);
    }
  }

  const result = {
    indusId: normalizedId,
    activity: activityKey,
    reports,
    skippedCount,
    timedOut,
    skipReasons
  };
  if (!timedOut) writePtwCache_(cacheKey, result);
  return result;
}

function extractDriveFileId_(urlValue) {
  const url = String(urlValue || "");
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : "";
}

function ptwCacheKey_(indusId, activity) {
  return `ptw_v1_${String(indusId || "").trim().toUpperCase()}_${String(activity || "").trim()}`;
}

function normalizeFilenameKey_(name) {
  return String(name || "").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function ptwFilenameToken_(ptwNumber) {
  return normalizePtwNumber_(ptwNumber).replace(/[^A-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function writePtwCache_(cacheKey, value) {
  try {
    const encoded = JSON.stringify(value);
    if (encoded.length <= PTW_CACHE_MAX_BYTES) {
      CacheService.getScriptCache().put(cacheKey, encoded, PTW_CACHE_TTL_SECONDS);
    }
  } catch (cacheWriteError) {
    console.warn(`PTW cache write skipped: ${cacheWriteError.message || cacheWriteError}`);
  }
}

function invalidatePtwCache_(indusId, checklistName) {
  try {
    const key = checklistKey_(checklistName);
    const cache = CacheService.getScriptCache();
    Object.keys(PTW_CHECKLIST_NAMES).forEach((activity) => {
      if (checklistKey_(PTW_CHECKLIST_NAMES[activity]) === key) {
        cache.remove(ptwCacheKey_(indusId, activity));
      }
    });
  } catch (cacheRemoveError) {
    console.warn(`PTW cache invalidate skipped: ${cacheRemoveError.message || cacheRemoveError}`);
  }
}

function getPtwPdfThumbnailWithRetry_(file) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const thumbnail = file.getThumbnail();
      if (thumbnail) return thumbnail;
    } catch (error) {
      if (attempt === 1) throw error;
    }
    if (attempt < 1) Utilities.sleep(250);
  }
  return null;
}

function fileIsInFolder_(file, folderId) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) return true;
  }
  return false;
}

function fileIsInAllowedFolders_(file, allowedFolderSet) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    const parent = parents.next();
    if (allowedFolderSet.has(parent.getId())) return true;
  }
  return false;
}

function findExistingIndusFolderIds_(rootFolderId, indusId) {
  const territory = countryFromIndusId_(indusId) || "Others";
  const root = DriveApp.getFolderById(rootFolderId);
  const countryFolders = root.getFoldersByName(territory);
  const ids = [];
  while (countryFolders.hasNext()) {
    const idFolders = countryFolders.next().getFoldersByName(indusId);
    while (idFolders.hasNext()) {
      ids.push(idFolders.next().getId());
    }
  }
  return ids;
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
    ensureEmailRegisterHeaders_(register);
    const trackers = ensureTrackerSheets_(spreadsheet);
    const detail = request.record || {};
    const indusId = String(detail.indusId || "").trim().toUpperCase();
    const country = String(detail.country || "").trim();
    const territory = resolveTerritory_(indusId, country);
    const recipients = resolveRecipients_(indusId, country);
    const reportFolder = getIndusFolder_(settings.folderId, territory, indusId);

    let rowNumber = findRequestRow_(register, request.requestId);
    const storage = storeReportPdf_(request, detail, reportFolder, trackers.audit, register);
    const file = storage.file;
    const fileId = file.getId();

    const fileUrl = file.getUrl();
    const folderUrl = reportFolder.getUrl();
    const sizeMb = file.getSize() / (1024 * 1024);
    const attachPdf = sizeMb <= 20;
    if (!attachPdf) recipients.forEach((email) => file.addViewer(email));

    const subject = `Checksheet submitted: ${file.getName().replace(/\.pdf$/i, "")}`;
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
      if (!storage.preserveTracker) {
        upsertAuditTracker_(trackers.audit, request, file, recipients, folderUrl, storage.status);
        if (isRfaiSnagsChecklist_(detail)) upsertSnagTracker_(trackers.snags, request, file, folderUrl, storage.status);
      }
      invalidatePtwCache_(indusId, detail.checklistName);
      rebuildIndusIdTracker_(trackers.audit, trackers.indus, settings.folderId);
      return { success: true, emailSent: true, fileName: file.getName(), fileUrl, folderUrl, recipients, storageAction: storage.action, storageMessage: storageMessage_(storage.action) };
    }

    const mailOptions = { name: "Civil Checksheet Studio" };
    if (attachPdf) mailOptions.attachments = [file.getBlob().setName(file.getName())];
    writeRegisterRow_(register, request, file, rowNumber, "Email queued");
    if (!rowNumber) rowNumber = register.getLastRow();
    if (!storage.preserveTracker) {
      upsertAuditTracker_(trackers.audit, request, file, recipients, folderUrl, storage.status);
      if (isRfaiSnagsChecklist_(detail)) upsertSnagTracker_(trackers.snags, request, file, folderUrl, storage.status);
    }
    invalidatePtwCache_(indusId, detail.checklistName);
    rebuildIndusIdTracker_(trackers.audit, trackers.indus, settings.folderId);

    if (isEmailPausedForIndusId_(indusId)) {
      markEmailHeld_(register, rowNumber);
      return {
        success: true,
        emailSent: false,
        emailHeld: true,
        message: "PDF saved to Drive. Email is held for Zambia (ZM-) and Nigeria (NG-) Indus IDs and has not been discarded.",
        fileName: file.getName(),
        fileUrl,
        folderUrl,
        recipients,
        storageAction: storage.action,
        storageMessage: storageMessage_(storage.action)
      };
    }

    beginEmailAttempt_(register, rowNumber);
    try {
      const sendInfo = sendEmailWithRelayFailover_(recipients, subject, body, mailOptions, file, file.getName(), attachPdf);
      markEmailSent_(register, rowNumber);
      return { success: true, emailSent: true, sentBy: sendInfo.sentBy, fileName: file.getName(), fileUrl, folderUrl, recipients, storageAction: storage.action, storageMessage: storageMessage_(storage.action) };
    } catch (emailError) {
      const errorMessage = String(emailError.message || emailError).slice(0, 300);
      markEmailQueued_(register, rowNumber, errorMessage);
      let retryScheduled = false;
      try {
        scheduleQueuedEmailRetry_(emailRetryDelayMs_(errorMessage, getEmailAttemptCount_(register, rowNumber)));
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
          ? "PDF saved. Email is queued for automatic retry."
          : "PDF saved. Email is queued; automatic retry setup needs owner authorization.",
        fileName: file.getName(),
        fileUrl,
        folderUrl,
        recipients,
        storageAction: storage.action,
        storageMessage: storageMessage_(storage.action)
      };
    }
  } catch (error) {
    throw new Error(`Submission could not be completed: ${error.message || error}`);
  } finally {
    lock.releaseLock();
  }
}

function ensureEmailRegisterHeaders_(sheet) {
  const firstColumn = 13;
  const neededColumns = firstColumn + EMAIL_REGISTER_HEADERS.length - 1;
  const currentColumns = sheet.getMaxColumns();
  if (currentColumns < neededColumns) sheet.insertColumnsAfter(currentColumns, neededColumns - currentColumns);
  const current = sheet.getRange(1, firstColumn, 1, EMAIL_REGISTER_HEADERS.length).getValues()[0];
  if (current.join("\u001f") !== EMAIL_REGISTER_HEADERS.join("\u001f")) {
    sheet.getRange(1, firstColumn, 1, EMAIL_REGISTER_HEADERS.length).setValues([EMAIL_REGISTER_HEADERS]);
  }
}

function storeReportPdf_(request, detail, reportFolder, audit, register) {
  const ptwNumber = normalizePtwNumber_(getPtwNumber_(detail));
  const isPtw = isPtwChecklistName_(detail.checklistName);
  if (isPtw && !ptwNumber) throw new Error("PTW Number is required before storing a Permit to Work checksheet.");

  const metrics = reportInformationMetrics_(detail);
  const prior = findComparableReports_(audit, register, detail, request.requestId, ptwNumber, isPtw);
  let destinationFolder = reportFolder;
  let storageStatus = "Active";
  let storageAction = "created-active";
  let entriesToArchive = [];

  if (isPtw && prior.length) {
    entriesToArchive = prior;
    storageAction = "replaced-same-ptw-number";
  } else if (isPtw) {
    storageAction = "kept-separate-ptw-number";
  } else if (prior.length) {
    const strongest = prior.reduce((best, entry) => compareInformationEntries_(entry, best) > 0 ? entry : best);
    if (isMoreInformativeThanEntry_(metrics, strongest)) {
      entriesToArchive = prior;
      storageAction = "replaced-with-more-information";
    } else if (prior.some((entry) => String(entry.row[0] || "") === request.requestId)) {
      if (!strongest.file || strongest.file.isTrashed()) throw new Error("The active PDF for this submission is missing from Drive.");
      return { file: strongest.file, status: "Active", action: "kept-active-more-informative", preserveTracker: true };
    } else {
      destinationFolder = getOrCreateFolder_(reportFolder, "Archive");
      storageStatus = "Archived";
      storageAction = "kept-active-more-informative";
    }
  }

  const fileName = ptwNumber ? ptwStorageFileName_(request.fileName, ptwNumber) : request.fileName;
  const pdfBytes = Utilities.base64Decode(request.pdfBase64);
  const file = destinationFolder.createFile(Utilities.newBlob(pdfBytes, "application/pdf", fileName));
  if (entriesToArchive.length) {
    try {
      archiveReportEntries_(entriesToArchive, audit, reportFolder);
    } catch (error) {
      console.error(`New PDF saved, but an older copy could not be archived: ${error.message || error}`);
      storageAction = "created-active-archive-warning";
    }
  }
  return { file, status: storageStatus, action: storageAction };
}

function findComparableReports_(audit, register, detail, requestId, ptwNumber, isPtw) {
  const lastRow = audit.getLastRow();
  if (lastRow < 2) return [];
  const rows = audit.getRange(2, 1, lastRow - 1, AUDIT_TRACKER_HEADERS.length).getValues();
  const indusId = String(detail.indusId || "").trim().toUpperCase();
  const checklist = checklistKey_(detail.checklistName);
  const ptwIndex = AUDIT_TRACKER_HEADERS.indexOf("PTW Number");
  const storageIndex = AUDIT_TRACKER_HEADERS.indexOf("Storage Status");
  return rows.map((row, index) => ({ row, rowNumber: index + 2 }))
    .filter(({ row }) => {
      if (String(row[10] || "").trim().toUpperCase() !== indusId) return false;
      if (String(row[storageIndex] || "").toLowerCase() === "archived") return false;
      if (isPtw) return normalizePtwNumber_(row[ptwIndex]) === ptwNumber;
      if (normalizePtwNumber_(row[ptwIndex]) || isPtwChecklistName_(row[12])) return false;
      return checklistKey_(row[12]) === checklist;
    })
    .map((entry) => {
      const fileId = getStoredPdfId_(register, entry.row, entry.rowNumber);
      let file = null;
      if (fileId) {
        try { file = DriveApp.getFileById(fileId); } catch (error) { console.warn("Stored report file could not be opened: " + error.message); }
      }
      return { ...entry, file };
    });
}

function getStoredPdfId_(register, auditRow, auditRowNumber) {
  const registerRow = findRequestRow_(register, String(auditRow[0] || ""));
  if (registerRow) {
    const id = String(register.getRange(registerRow, 11).getValue() || "");
    if (id) return id;
  }
  const url = String(auditRow[20] || "");
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : "";
}

function archiveReportEntries_(entries, audit, reportFolder) {
  const archiveFolder = getOrCreateFolder_(reportFolder, "Archive");
  const storageColumn = AUDIT_TRACKER_HEADERS.indexOf("Storage Status") + 1;
  entries.forEach((entry) => {
    if (!entry.file) throw new Error("A prior PDF could not be found; no report was replaced.");
    if (!entry.file.isTrashed()) entry.file.moveTo(archiveFolder);
    audit.getRange(entry.rowNumber, storageColumn).setValue("Archived");
  });
}

function reportInformationMetrics_(detail) {
  let informationFields = 0;
  let photoCount = 0;
  const visit = (value, key) => {
    if (value == null) return;
    if (key === "photos" && Array.isArray(value)) {
      photoCount += value.length;
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((entry) => visit(entry, ""));
      return;
    }
    if (typeof value === "object") {
      Object.keys(value).forEach((childKey) => visit(value[childKey], childKey));
      return;
    }
    const text = String(value).trim();
    if (!text || /^(pending|select|choose)$/i.test(text)) return;
    if (key === "status" || ["remarks", "value", "description", "reading", "actual", "answer"].some((name) => key.toLowerCase().includes(name))) {
      informationFields += 1;
    }
  };
  visit(detail.itemResponses || {}, "itemResponses");
  visit(detail.photoEvidence || {}, "photoEvidence");
  return {
    completed: finiteNumber_(detail.completedCheckpoints),
    informationFields,
    photoCount
  };
}

function compareInformationEntries_(left, right) {
  const fieldsColumn = AUDIT_TRACKER_HEADERS.indexOf("Information Fields");
  const photosColumn = AUDIT_TRACKER_HEADERS.indexOf("Photo Count");
  const leftKnown = left.row[fieldsColumn] !== "" || left.row[photosColumn] !== "";
  const rightKnown = right.row[fieldsColumn] !== "" || right.row[photosColumn] !== "";
  if (leftKnown !== rightKnown) return leftKnown ? 1 : -1;
  const leftScore = [finiteNumber_(left.row[14]), finiteNumber_(left.row[fieldsColumn]), finiteNumber_(left.row[photosColumn])];
  const rightScore = [finiteNumber_(right.row[14]), finiteNumber_(right.row[fieldsColumn]), finiteNumber_(right.row[photosColumn])];
  for (let index = 0; index < leftScore.length; index += 1) {
    if (leftScore[index] !== rightScore[index]) return leftScore[index] > rightScore[index] ? 1 : -1;
  }
  return 0;
}

function isMoreInformativeThanEntry_(metrics, entry) {
  const fieldsColumn = AUDIT_TRACKER_HEADERS.indexOf("Information Fields");
  const photosColumn = AUDIT_TRACKER_HEADERS.indexOf("Photo Count");
  const oldFieldsKnown = entry.row[fieldsColumn] !== "" || entry.row[photosColumn] !== "";
  const oldScore = [finiteNumber_(entry.row[14]), finiteNumber_(entry.row[fieldsColumn]), finiteNumber_(entry.row[photosColumn])];
  const newScore = [metrics.completed, metrics.informationFields, metrics.photoCount];
  if (!oldFieldsKnown) return newScore[0] > oldScore[0];
  for (let index = 0; index < newScore.length; index += 1) {
    if (newScore[index] !== oldScore[index]) return newScore[index] > oldScore[index];
  }
  return false;
}

function getPtwNumber_(detail) {
  const meta = detail && detail.meta || {};
  return detail && (detail.ptwNumber || detail.permitNumber) || meta.ptw_number || "";
}

function normalizePtwNumber_(value) {
  return String(value || "").trim().replace(/\s+/g, " ").toUpperCase();
}

function isPtwChecklistName_(name) {
  return /\bpermit\b/i.test(String(name || ""));
}

function ptwStorageFileName_(fileName, ptwNumber) {
  const suffix = normalizePtwNumber_(ptwNumber).replace(/[^A-Z0-9.-]+/g, "_").replace(/_+/g, "_").slice(0, 80);
  const base = String(fileName || "Checksheet.pdf").replace(/\.pdf$/i, "").slice(0, 190);
  return base + "_PTW_" + suffix + ".pdf";
}

function storageMessage_(action) {
  return ({
    "created-active": "Saved as the active Drive copy.",
    "existing": "Reused the existing Drive PDF for this submission.",
    "replaced-with-more-information": "The more-complete report is now active; the older PDF was moved to Archive.",
    "created-active-archive-warning": "The new PDF is saved in Drive; an older copy could not be moved to Archive.",
    "kept-active-more-informative": "The active Drive PDF has more recorded information; this submission was saved in Archive.",
    "replaced-same-ptw-number": "The matching PTW Number was updated; the older PDF was moved to Archive.",
    "kept-separate-ptw-number": "Saved as a separate PTW PDF because its PTW Number differs."
  })[action] || "Saved the report in Drive.";
}

function installQueuedEmailRetry() {
  // Accessing triggers prompts for the approved script.scriptapp scope.
  ScriptApp.getProjectTriggers();
  const settings = getStorageSettings_();
  const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
  const register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
  ensureEmailRegisterHeaders_(register);
  if (!hasQueuedEmails_(register)) return "No queued email reports need a retry trigger.";
  scheduleQueuedEmailRetry_(60 * 1000);
  return "Automatic retry scheduled for queued email reports.";
}

function processQueuedEmails() {
  clearQueuedEmailRetry_();

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    scheduleQueuedEmailRetry_(60 * 60 * 1000);
    return;
  }

  let register = null;
  let nextRetryDelay = null;
  try {
    const settings = getStorageSettings_();
    const spreadsheet = SpreadsheetApp.openById(settings.sheetId);
    register = spreadsheet.getSheetByName("Submissions") || spreadsheet.getSheets()[0];
    ensureEmailRegisterHeaders_(register);
    const audit = spreadsheet.getSheetByName(CONFIG.auditTrackerName);
    const lastRow = register.getLastRow();

    for (let rowNumber = 2; rowNumber <= lastRow; rowNumber += 1) {
      const row = register.getRange(rowNumber, 1, 1, 12).getValues()[0];
      const heldAndReleased = isEmailHeldStatus_(row[9]) && !isEmailPausedForIndusId_(row[2]);
      if (!isEmailPendingStatus_(row[9]) && !heldAndReleased) continue;
      if (isEmailPausedForIndusId_(row[2])) {
        markEmailHeld_(register, rowNumber);
        continue;
      }
      try {
        const auditRowNumber = audit && findTrackerRow_(audit, String(row[0] || ""), 1);
        const details = auditRowNumber
          ? audit.getRange(auditRowNumber, 1, 1, AUDIT_TRACKER_HEADERS.length).getValues()[0]
          : [];
        const country = details[11] || countryFromIndusId_(row[2]);
        const recipients = String(details[17] || "").split(",").map((email) => email.trim()).filter(Boolean);
        if (!recipients.length) recipients.push(...resolveRecipients_(row[2], country));
        const file = DriveApp.getFileById(String(row[10] || ""));
        const fileName = String(row[6] || file.getName());
        const attachPdf = file.getSize() <= 20 * 1024 * 1024;
        if (!attachPdf) recipients.forEach((email) => file.addViewer(email));
        const subject = `Checksheet submitted: ${fileName.replace(/\.pdf$/i, "")}`;
        const body = [
          "A checksheet was submitted from Civil Checksheet Studio.",
          "",
          `Indus ID: ${details[10] || row[2] || "-"}`,
          `Country: ${country || "-"}`,
          `Site: ${details[8] || row[3] || "-"}`,
          `Checksheet: ${details[12] || row[4] || "-"}`,
          `Submitted by: ${details[5] || row[5] || "-"}`,
          `Completion: ${formatPercent_(details[16])} (${details[14] || 0}/${details[13] || 0})`,
          `Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Africa/Kampala" })}`,
          attachPdf ? "The PDF report is attached." : `The PDF is stored in Drive: ${file.getUrl()}`
        ].join("\n");
        const mailOptions = { name: "Civil Checksheet Studio" };
        if (attachPdf) mailOptions.attachments = [file.getBlob().setName(fileName)];

        beginEmailAttempt_(register, rowNumber);
        sendEmailWithRelayFailover_(recipients, subject, body, mailOptions, file, fileName, attachPdf);
        markEmailSent_(register, rowNumber);
      } catch (emailError) {
        const errorMessage = String(emailError.message || emailError).slice(0, 300);
        markEmailQueued_(register, rowNumber, errorMessage);
        const delay = emailRetryDelayMs_(errorMessage, getEmailAttemptCount_(register, rowNumber));
        nextRetryDelay = nextRetryDelay == null ? delay : Math.min(nextRetryDelay, delay);
      }
    }

    if (hasQueuedEmails_(register)) scheduleQueuedEmailRetry_(nextRetryDelay || EMAIL_QUEUE_RETRY_DELAY_MS);
  } catch (error) {
    if (register && hasQueuedEmails_(register)) scheduleQueuedEmailRetry_(nextRetryDelay || 60 * 60 * 1000);
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function isEmailPendingStatus_(value) {
  return /^Email (queued|sending|needs retry|failed)\b/i.test(String(value || ""));
}

function isEmailHeldStatus_(value) {
  return /^Email held:/i.test(String(value || ""));
}

function isEmailPausedForIndusId_(indusId) {
  const prefix = String(indusId || "").trim().toUpperCase().slice(0, 2);
  return EMAIL_PAUSED_ID_PREFIXES.has(prefix);
}

function markEmailHeld_(register, rowNumber) {
  register.getRange(rowNumber, 10).setValue(EMAIL_PAUSE_STATUS);
  register.getRange(rowNumber, 14).setValue(EMAIL_PAUSE_STATUS);
}

function beginEmailAttempt_(register, rowNumber) {
  const attemptColumn = 13;
  const lastAttemptColumn = 15;
  const attempts = getEmailAttemptCount_(register, rowNumber) + 1;
  register.getRange(rowNumber, 10).setValue("Email sending");
  register.getRange(rowNumber, attemptColumn).setValue(attempts);
  register.getRange(rowNumber, lastAttemptColumn).setValue(new Date());
  return attempts;
}

function markEmailSent_(register, rowNumber) {
  register.getRange(rowNumber, 10).setValue("Email sent");
  register.getRange(rowNumber, 14).clearContent();
  register.getRange(rowNumber, 15).setValue(new Date());
}

function markEmailQueued_(register, rowNumber, errorMessage) {
  register.getRange(rowNumber, 10).setValue(`Email queued: ${String(errorMessage || "Retry pending").slice(0, 220)}`);
  register.getRange(rowNumber, 14).setValue(String(errorMessage || "Retry pending").slice(0, 500));
}

function getEmailAttemptCount_(register, rowNumber) {
  return finiteNumber_(register.getRange(rowNumber, 13).getValue());
}

function getEmailRelayUrls_() {
  const raw = String(PropertiesService.getScriptProperties().getProperty(EMAIL_RELAY_URLS_PROPERTY) || "").trim();
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map((url) => String(url || "").trim()).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return raw.split(/[\s,;]+/).map((url) => url.trim()).filter((url) => /^https:\/\/script\.google\.com\/macros\/s\//i.test(url));
}

function getMailRelayKey_() {
  return String(PropertiesService.getScriptProperties().getProperty(MAIL_RELAY_KEY_PROPERTY) || MAIL_RELAY_KEY_DEFAULT || "").trim();
}

function sendEmailWithRelayFailover_(recipients, subject, body, mailOptions, file, fileName, attachPdf) {
  let primaryError = "";
  const primaryQuota = MailApp.getRemainingDailyQuota();
  if (primaryQuota >= recipients.length) {
    try {
      MailApp.sendEmail(recipients.join(","), subject, body, mailOptions);
      return { sentBy: CONFIG.sender, viaRelay: false };
    } catch (error) {
      primaryError = String(error && error.message ? error.message : error);
      const isQuotaError = /quota|too many|daily limit|recipient limit|service invoked too many times/i.test(primaryError);
      if (!isQuotaError) throw error;
      console.warn(`Primary sender quota/limit hit, trying backup relays: ${primaryError}`);
    }
  } else {
    primaryError = `Primary daily email quota exhausted (remaining: ${primaryQuota}, needed: ${recipients.length}).`;
    console.warn(primaryError);
  }

  const relayUrls = getEmailRelayUrls_();
  if (!relayUrls.length) {
    throw new Error(primaryError || "Daily email recipient quota reached.");
  }

  const relayKey = getMailRelayKey_();
  const errors = [primaryError];
  for (let index = 0; index < relayUrls.length; index += 1) {
    const relayUrl = relayUrls[index];
    try {
      const response = UrlFetchApp.fetch(relayUrl, {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify({
          key: relayKey,
          recipients,
          subject,
          body,
          senderName: (mailOptions && mailOptions.name) || "Indus Africa Checksheets",
          fileId: file ? file.getId() : "",
          fileName: fileName || (file ? file.getName() : "Checksheet.pdf"),
          attachPdf: Boolean(attachPdf)
        }),
        muteHttpExceptions: true
      });
      const text = response.getContentText();
      let data = null;
      try { data = JSON.parse(text); } catch { data = null; }
      if (data && data.success) {
        return { sentBy: data.sentBy || `relay-${index + 1}`, viaRelay: true, remainingQuota: data.remainingQuota };
      }
      errors.push(`Relay ${index + 1}: ${data && data.error ? data.error : "Unexpected HTTP " + response.getResponseCode()}`);
    } catch (relayError) {
      errors.push(`Relay ${index + 1}: ${String(relayError && relayError.message ? relayError.message : relayError)}`);
    }
  }

  throw new Error(`All email senders exhausted or unavailable. ${errors.join(" | ").slice(0, 260)}`);
}

function checkRelayPoolStatus() {
  const status = [{ account: CONFIG.sender, role: "primary", remainingQuota: MailApp.getRemainingDailyQuota() }];
  const relayUrls = getEmailRelayUrls_();
  const relayKey = getMailRelayKey_();
  relayUrls.forEach((relayUrl, index) => {
    try {
      const sep = relayUrl.indexOf("?") >= 0 ? "&" : "?";
      const response = UrlFetchApp.fetch(`${relayUrl}${sep}key=${encodeURIComponent(relayKey)}`, {
        method: "get",
        muteHttpExceptions: true
      });
      const data = JSON.parse(response.getContentText());
      status.push({ role: `relay-${index + 1}`, ...data });
    } catch (error) {
      status.push({ role: `relay-${index + 1}`, success: false, error: String(error && error.message ? error.message : error) });
    }
  });
  console.log(JSON.stringify(status, null, 2));
  return status;
}

function emailRetryDelayMs_(errorMessage, attempts) {
  if (/quota|too many|daily limit|recipient limit|service invoked too many times/i.test(String(errorMessage || ""))) {
    return EMAIL_QUEUE_RETRY_DELAY_MS;
  }
  return Math.min(EMAIL_QUEUE_RETRY_DELAY_MS, EMAIL_RETRY_BASE_DELAY_MS * Math.pow(2, Math.min(5, Math.max(0, attempts - 1))));
}

function clearQueuedEmailRetry_() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === EMAIL_QUEUE_HANDLER)
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  PropertiesService.getScriptProperties().deleteProperty(EMAIL_QUEUE_NEXT_AT_PROPERTY);
}

function scheduleQueuedEmailRetry_(delayMs) {
  const properties = PropertiesService.getScriptProperties();
  const requestedAt = Date.now() + Math.max(60 * 1000, Number(delayMs) || 60 * 1000);
  const scheduledAt = Number(properties.getProperty(EMAIL_QUEUE_NEXT_AT_PROPERTY) || 0);
  const existing = ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === EMAIL_QUEUE_HANDLER);
  if (scheduledAt && scheduledAt <= requestedAt && existing.length) return;
  existing.forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  properties.setProperty(EMAIL_QUEUE_NEXT_AT_PROPERTY, String(requestedAt));
  ScriptApp.newTrigger(EMAIL_QUEUE_HANDLER)
    .timeBased()
    .after(Math.max(60 * 1000, requestedAt - Date.now()))
    .create();
}

function hasQueuedEmails_(register) {
  const lastRow = register.getLastRow();
  if (lastRow < 2) return false;
  return register.getRange(2, 3, lastRow - 1, 8).getValues()
    .some((row) => {
      const indusId = row[0];
      const status = row[7];
      return isEmailPendingStatus_(status) || (isEmailHeldStatus_(status) && !isEmailPausedForIndusId_(indusId));
    });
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
  validateUniqueRelatedPtwPhotos_(request.record);
  if (!["Uganda", "Zambia", "Nigeria"].includes(String(request.record.country || "").trim())) {
    throw new Error("Select Uganda, Zambia, or Nigeria as the Country.");
  }
  if (JSON.stringify(request.record).length > 2000000) throw new Error("The checklist data is too large to submit.");
}

function validateUniqueRelatedPtwPhotos_(record) {
  const photos = record.photoEvidence && record.photoEvidence["latest-related-ptw-documents"]?.photos;
  if (!Array.isArray(photos)) return;
  const numbers = new Set();
  photos.forEach((photo) => {
    const number = normalizePtwNumber_(photo && photo.ptwNumber);
    if (!number) throw new Error("Enter a PTW Number for each PTW photo.");
    if (numbers.has(number)) throw new Error("The two PTW photos must have different PTW Numbers.");
    numbers.add(number);
  });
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

function findExistingIndusFolder_(rootFolderId, indusId) {
  const territory = countryFromIndusId_(indusId) || "Others";
  const root = DriveApp.getFolderById(rootFolderId);
  const countryFolders = root.getFoldersByName(territory);
  if (!countryFolders.hasNext()) return null;
  const idFolders = countryFolders.next().getFoldersByName(indusId);
  return idFolders.hasNext() ? idFolders.next() : null;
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
  let snags = spreadsheet.getSheetByName(CONFIG.snagTrackerName);
  if (!snags) snags = spreadsheet.insertSheet(CONFIG.snagTrackerName);
  setHeaders_(snags, SNAG_TRACKER_HEADERS);
  return { audit, indus, snags };
}

function isRfaiSnagsChecklist_(detail) {
  if (!detail) return false;
  const templateId = String(detail.templateSnapshot && detail.templateSnapshot.id || "").trim();
  if (templateId === "tpl-rfai-snags-checklist") return true;
  if (detail.templateSnapshot && detail.templateSnapshot.snagListMode) return true;
  return /rfai\s+snags?\s+checklist/i.test(String(detail.checklistName || ""));
}

function upsertSnagTracker_(sheet, request, file, folderUrl, storageStatus) {
  const detail = request.record || {};
  const sections = detail.templateSnapshot && Array.isArray(detail.templateSnapshot.sections)
    ? detail.templateSnapshot.sections
    : [];
  const itemResponses = detail.itemResponses || {};
  const submittedAt = new Date();
  const inspectionDate = safeCell_(recordValue_(detail, "inspectionDate", ["inspectionDate", "audit_date", "date_of_audit", "date_of_inspection", "inspection_date"]));
  const indusId = safeCell_(String(detail.indusId || "").trim().toUpperCase());
  const country = safeCell_(recordValue_(detail, "country", ["country", "country_circle"]));
  const siteId = safeCell_(recordValue_(detail, "siteId", ["site_id", "site_id_name", "opco_site_id", "opco_id"]));
  const siteName = safeCell_(recordValue_(detail, "siteName", ["site_name", "work_location", "site_name_address"]));
  const buildPartner = safeCell_(recordValue_(detail, "buildPartner", ["build_partner", "tsp_name", "partner_name"]));
  const partnerSupervisor = safeCell_(recordValue_(detail, "partnerSupervisor", ["partner_supervisor", "site_supervisor_name"]));
  const qualityAgency = safeCell_(recordValue_(detail, "qualityAgency", ["quality_agency", "quality_audit_agency"]));
  const engineer = safeCell_(recordValue_(detail, "auditEngineer", ["audit_engineer", "auditor"]));
  const pdfUrl = safeCell_(file.getUrl());
  const safeFolderUrl = safeCell_(folderUrl);
  const safeStatus = safeCell_(storageStatus || "Active");

  const newRows = [];
  let snagSerial = 0;
  sections.forEach((section) => {
    const items = Array.isArray(section && section.items) ? section.items : [];
    items.forEach((item) => {
      const response = itemResponses[item.id] || {};
      const description = String(response.description || "").trim();
      const remarks = String(response.remarks || "").trim();
      const rawStatus = String(response.status || "").trim();
      const normalizedStatus = (rawStatus === "Rectified" || rawStatus === "OK" || rawStatus === "Pass")
        ? "Rectified"
        : "Pending";
      if (!description && !remarks && normalizedStatus !== "Rectified") return;
      snagSerial += 1;
      newRows.push([
        safeCell_(request.requestId),
        submittedAt,
        inspectionDate,
        indusId,
        country,
        siteId,
        siteName,
        buildPartner,
        partnerSupervisor,
        qualityAgency,
        engineer,
        snagSerial,
        safeCell_(description || item.item || ("Snag " + snagSerial)),
        normalizedStatus,
        safeCell_(remarks || ""),
        pdfUrl,
        safeFolderUrl,
        safeStatus
      ]);
    });
  });

  const lastRow = sheet.getLastRow();
  const keptRows = [];
  if (lastRow > 1) {
    const existing = sheet.getRange(2, 1, lastRow - 1, SNAG_TRACKER_HEADERS.length).getValues();
    existing.forEach((row) => {
      if (String(row[0] || "") !== String(request.requestId || "")) {
        keptRows.push(row);
      }
    });
  }

  const allRows = keptRows.concat(newRows);
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, SNAG_TRACKER_HEADERS.length).clearContent();
  }
  if (allRows.length) {
    sheet.getRange(2, 1, allRows.length, SNAG_TRACKER_HEADERS.length).setValues(allRows);
  }
}

function setHeaders_(sheet, headers) {
  const current = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  if (current.join("\u001f") !== headers.join("\u001f")) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
}

function upsertAuditTracker_(sheet, request, file, recipients, folderUrl, storageStatus) {
  const detail = request.record || {};
  const metrics = reportInformationMetrics_(detail);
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
    JSON.stringify(normalizeChecklistCatalog_(detail.availableChecklists)), metrics.informationFields,
    metrics.photoCount, safeCell_(normalizePtwNumber_(getPtwNumber_(detail))), safeCell_(storageStatus || "Active")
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
    normalizeChecklistCatalog_(row[AUDIT_TRACKER_HEADERS.indexOf("Checklist Catalog JSON")]).forEach((name) => addChecklistToCatalog_(catalog, name));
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
    const folderUrl = String(latest[18] || "").trim() || getIndusFolder_(rootFolderId, resolveTerritory_(indusId, latest[11]), indusId).getUrl();
    const summary = [
      safeCell_(indusId), safeCell_(latest[11]), safeCell_(latest[8]), safeCell_(latest[7]),
      safeCell_(latest[2]), latest[1], total ? formatPercent_(completed * 100 / total) : "0.00%",
      completed, pending, total, safeCell_(folderUrl)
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
