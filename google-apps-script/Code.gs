const CONFIG = {
  sender: "raj.man.anusha@gmail.com",
  recipients: ["rajendra.singh1@industowers.com", "Qesh.uganda@industowers.com"],
  storageFolderName: "Civil Checksheet Submissions",
  registerName: "Civil Checksheet Submission Register",
  appOrigins: ["https://rajmananusha-sudo.github.io"]
};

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
    const sheet = SpreadsheetApp.openById(settings.sheetId).getSheets()[0];
    let rowNumber = findRequestRow_(sheet, request.requestId);
    let fileId = rowNumber ? String(sheet.getRange(rowNumber, 11).getValue() || "") : "";
    let jsonFileId = rowNumber ? String(sheet.getRange(rowNumber, 12).getValue() || "") : "";
    let file;

    if (rowNumber && sheet.getRange(rowNumber, 10).getValue() === "Email sent") {
      return { success: true, fileName: sheet.getRange(rowNumber, 7).getValue(), fileUrl: sheet.getRange(rowNumber, 8).getValue() };
    }

    if (fileId) {
      file = DriveApp.getFileById(fileId);
    } else {
      const pdfBytes = Utilities.base64Decode(request.pdfBase64);
      const pdf = Utilities.newBlob(pdfBytes, "application/pdf", request.fileName);
      file = DriveApp.getFolderById(settings.folderId).createFile(pdf);
      fileId = file.getId();

      const recordName = request.fileName.replace(/\.pdf$/i, "") + "_data.json";
      const recordBlob = Utilities.newBlob(JSON.stringify(request.record), "application/json", recordName);
      const recordFile = DriveApp.getFolderById(settings.folderId).createFile(recordBlob);
      jsonFileId = recordFile.getId();
      writeRegisterRow_(sheet, request, file, recordFile, rowNumber, "Email queued");
      rowNumber = sheet.getLastRow();
    }

    const recipients = CONFIG.recipients.join(",");
    const sizeMb = file.getSize() / (1024 * 1024);
    const attachPdf = sizeMb <= 20;
    if (!attachPdf) CONFIG.recipients.forEach((email) => file.addViewer(email));

    const detail = request.record || {};
    const subject = `Checksheet submitted: ${request.fileName.replace(/\.pdf$/i, "")}`;
    const body = [
      "A checksheet was submitted from Civil Checksheet Studio.",
      "",
      `Indus ID: ${detail.indusId || "-"}`,
      `Site: ${detail.siteName || "-"}`,
      `Checksheet: ${detail.checklistName || "-"}`,
      `Submitted by: ${detail.auditEngineer || "-"}`,
      `Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Africa/Kampala" })}`,
      attachPdf ? "The PDF report is attached." : `The PDF is stored in Drive and shared with the recipients: ${file.getUrl()}`
    ].join("\n");

    const options = { name: "Civil Checksheet Studio" };
    if (attachPdf) options.attachments = [file.getBlob().setName(request.fileName)];
    MailApp.sendEmail(recipients, subject, body, options);
    sheet.getRange(rowNumber, 10).setValue("Email sent");
    return { success: true, fileName: file.getName(), fileUrl: file.getUrl() };
  } catch (error) {
    throw new Error(`Submission could not be completed: ${error.message || error}`);
  } finally {
    lock.releaseLock();
  }
}

function setupStorage_() {
  const properties = PropertiesService.getScriptProperties();
  let folderId = properties.getProperty("CHECKSHEET_FOLDER_ID");
  let sheetId = properties.getProperty("CHECKSHEET_REGISTER_ID");
  if (!folderId) folderId = DriveApp.createFolder(CONFIG.storageFolderName).getId();
  if (!sheetId) {
    const spreadsheet = SpreadsheetApp.create(CONFIG.registerName);
    const sheet = spreadsheet.getSheets()[0];
    sheet.setName("Submissions");
    sheet.appendRow(["Request ID", "Submitted At (EAT)", "Indus ID", "Site Name", "Checksheet", "Audit Engineer", "PDF File", "PDF URL", "Data File URL", "Email Status", "PDF File ID", "Data File ID"]);
    DriveApp.getFileById(spreadsheet.getId()).moveTo(DriveApp.getFolderById(folderId));
    sheetId = spreadsheet.getId();
  }
  properties.setProperties({ CHECKSHEET_FOLDER_ID: folderId, CHECKSHEET_REGISTER_ID: sheetId });
  return { folderUrl: DriveApp.getFolderById(folderId).getUrl(), registerUrl: SpreadsheetApp.openById(sheetId).getUrl() };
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
  if (request.pdfBase64.length > 62_000_000) throw new Error("This report is too large to upload. Reduce the number of photos and try again.");
  if (!request.record || !request.record.checklistName) throw new Error("Missing checksheet details.");
  if (JSON.stringify(request.record).length > 2_000_000) throw new Error("The checklist data is too large to submit.");
}

function findRequestRow_(sheet, requestId) {
  if (sheet.getLastRow() < 2) return 0;
  const match = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).createTextFinder(requestId).matchEntireCell(true).findNext();
  return match ? match.getRow() : 0;
}

function writeRegisterRow_(sheet, request, pdfFile, dataFile, rowNumber, emailStatus) {
  const record = request.record || {};
  const row = [
    request.requestId,
    new Date(),
    record.indusId || "",
    record.siteName || "",
    record.checklistName || "",
    record.auditEngineer || "",
    pdfFile.getName(),
    pdfFile.getUrl(),
    dataFile ? dataFile.getUrl() : "",
    emailStatus,
    pdfFile.getId(),
    dataFile ? dataFile.getId() : ""
  ];
  if (rowNumber) sheet.getRange(rowNumber, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
}
