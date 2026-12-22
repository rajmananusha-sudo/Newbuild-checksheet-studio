/**
 * Indus Africa Checksheets - Secondary Gmail Mail Relay
 *
 * Deploy this file as a standalone Google Apps Script Web App inside each
 * backup Gmail account:
 *   - rajendra.uganda@gmail.com
 *   - rajendra.uganda85@gmail.com
 *
 * Deployment settings:
 *   - Execute as: Me
 *   - Who has access: Anyone
 *
 * IMPORTANT: Share the Drive folder "Civil Checksheet Submissions" as Viewer
 * with each backup Gmail account so this relay can attach report PDFs directly
 * from Google Drive.
 */

const RELAY_KEY_DEFAULT = "ia_relay_4100c274d75c9c36c561258fb6df6217162f60c3";

function doGet(e) {
  const params = e && e.parameter ? e.parameter : {};
  if (!isValidRelayKey_(params.key)) {
    return relayJson_({ success: false, error: "Unauthorized relay request." });
  }
  return relayJson_({
    success: true,
    account: getRelayAccountEmail_(),
    remainingQuota: MailApp.getRemainingDailyQuota()
  });
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
    const payload = raw ? JSON.parse(raw) : {};
    if (!isValidRelayKey_(payload.key)) {
      return relayJson_({ success: false, error: "Unauthorized relay request." });
    }

    const recipients = Array.isArray(payload.recipients)
      ? payload.recipients.map((email) => String(email || "").trim()).filter(Boolean)
      : String(payload.recipients || "").split(",").map((email) => email.trim()).filter(Boolean);
    if (!recipients.length) {
      return relayJson_({ success: false, error: "No recipients provided." });
    }

    const remainingQuota = MailApp.getRemainingDailyQuota();
    if (remainingQuota < recipients.length) {
      return relayJson_({
        success: false,
        quotaExhausted: true,
        remainingQuota,
        account: getRelayAccountEmail_(),
        error: "Daily email recipient quota reached on relay account."
      });
    }

    const subject = String(payload.subject || "Checksheet Report");
    const body = String(payload.body || "");
    const options = {
      name: String(payload.senderName || "Indus Africa Checksheets")
    };

    if (payload.attachPdf && payload.fileId) {
      const file = DriveApp.getFileById(String(payload.fileId));
      const fileName = String(payload.fileName || file.getName() || "Checksheet.pdf");
      options.attachments = [file.getBlob().setName(fileName)];
    }

    MailApp.sendEmail(recipients.join(","), subject, body, options);
    return relayJson_({
      success: true,
      sentBy: getRelayAccountEmail_(),
      remainingQuota: MailApp.getRemainingDailyQuota()
    });
  } catch (error) {
    const message = String(error && error.message ? error.message : error);
    const quotaExhausted = /quota|too many|daily limit|recipient limit|service invoked too many times/i.test(message);
    return relayJson_({
      success: false,
      quotaExhausted,
      account: getRelayAccountEmail_(),
      error: message.slice(0, 300)
    });
  }
}

function isValidRelayKey_(provided) {
  const expected = String(
    PropertiesService.getScriptProperties().getProperty("MAIL_RELAY_KEY") || RELAY_KEY_DEFAULT || ""
  ).trim();
  const actual = String(provided || "").trim();
  if (!expected || actual.length !== expected.length) return false;
  let diff = 0;
  for (let index = 0; index < expected.length; index += 1) {
    diff |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  }
  return diff === 0;
}

function getRelayAccountEmail_() {
  try {
    return Session.getEffectiveUser().getEmail() || "relay-account";
  } catch {
    return "relay-account";
  }
}

function relayJson_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
