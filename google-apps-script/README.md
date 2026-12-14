# Google Apps Script backend

This backend stores each submitted report PDF and a structured JSON snapshot in a private Google Drive folder, adds a row to a private Google Sheet, and emails the PDF to the two configured recipients. The Gmail account that owns and deploys the script is the sender.

## Current deployment

The service is deployed from `raj.man.anusha@gmail.com` as a web app that runs as the owner and requires Google sign-in. The private Drive folder and submission register have been initialized. The endpoint is configured in the root `backend-config.js`.

## Recreating the deployment

1. Create a standalone project at `https://script.google.com/` while signed into `raj.man.anusha@gmail.com`.
2. Add `Code.gs` and `Bridge.html` from this folder and enable **Show appsscript.json manifest file** in Project Settings. Replace the manifest with this folder's `appsscript.json`.
3. `setupStorage_` is intentionally private and does not appear in the run-function menu. To initialize a new project, temporarily add `function initializeStorage() { return setupStorage_(); }`, run it once, then remove the wrapper before deployment. Review the Drive, Sheets, and mail-send permissions. It creates a private Drive folder and submission-register spreadsheet.
4. Deploy as a **Web app**, executing as the deploying account and available to **any logged-in Google user**. Do not choose anonymous access. Copy the deployed `/exec` URL.
5. Put that URL in `backend-config.js` as `window.CHECKSHEET_BACKEND_URL`.
6. Deploy the updated static app to GitHub Pages. A submission requires the field user to be signed in to a Google account.

The endpoint accepts requests only from the configured GitHub Pages origin. Recipient addresses are fixed in `Code.gs` and are not accepted from the browser. Reports up to 20 MB are attached to email; larger PDFs are stored in the private Drive folder and shared only with the two recipients before a link is emailed. Unsubmitted drafts remain in the user's browser; submitted PDFs and JSON snapshots are stored centrally.
