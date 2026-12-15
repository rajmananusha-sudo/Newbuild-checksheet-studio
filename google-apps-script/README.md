# Google Apps Script backend

This backend stores each submitted report PDF in private Google Drive folders, updates a private Google Sheet with the structured submission details, and emails the PDF using country and Indus ID routing. It does not create a separate JSON file in Drive. The Gmail account that owns and deploys the script is the sender.

## Routing and storage

- The ID must match `UG-` / `ZM-` / `NG-` followed by exactly seven digits.
- Matching ID and Country pairs route Uganda to Rajendra Singh and QESH Uganda, Zambia to Rajiv Nair, and Nigeria to Shazad Husain. If the ID prefix and selected Country conflict, email goes only to the default Rajendra address.
- Drive stores a report under `Civil Checksheet Submissions/<ID country or selected country>/<Indus ID>/`. When ID and Country conflict, the ID prefix determines the folder.
- The spreadsheet contains `Submissions`, `Audit Tracker`, and `Indus ID Tracker` tabs. The tracker tabs are Google Sheets and can be downloaded from Sheets as Excel workbooks.
- `Audit Tracker` records each report's inspection details, completion score, recipients, Drive links, and the checklist catalog available in the app at submission time. `Indus ID Tracker` has one status column per embedded checklist and marks it `Completed` for an Indus ID after any user submits that checklist; all not-yet-submitted checklists show `Pending`. Overall checkpoint completion remains a separate score.

## Current deployment

The service is deployed from `raj.man.anusha@gmail.com` as a web app that runs as the owner and requires Google sign-in. The private Drive folder and submission register have been initialized. The endpoint is configured in the root `backend-config.js`.

## Recreating the deployment

1. Create a standalone project at `https://script.google.com/` while signed into `raj.man.anusha@gmail.com`.
2. Add `Code.gs` and `Bridge.html` from this folder and enable **Show appsscript.json manifest file** in Project Settings. Replace the manifest with this folder's `appsscript.json`.
3. Run the public `initializeChecksheetStorage` helper once. It creates or reuses the private Drive folder and submission-register spreadsheet, sets the spreadsheet timezone, and creates the two tracker tabs. Review the Drive and Sheets permissions before authorizing.
4. Deploy as a **Web app**, executing as the deploying account and available to **any logged-in Google user**. Do not choose anonymous access. Copy the deployed `/exec` URL.
5. Put that URL in `backend-config.js` as `window.CHECKSHEET_BACKEND_URL`.
6. Create a new web-app deployment version using the updated `Code.gs` and `Bridge.html`.
7. Deploy the updated static app to GitHub Pages. A submission requires the field user to be signed in to a Google account.

## Email quota retries

If the daily Gmail recipient quota is reached, the PDF remains saved and the submission is marked `Email queued`; the user can still download the PDF. Run `installQueuedEmailRetry` once from the Apps Script editor and authorize the Apps Script trigger permission. Queued emails are then retried automatically about once per day until sent. For an older queued submission that predates the Audit Tracker update, the original user must press Submit again once after the new deployment; the existing PDF is reused, and the tracker details needed for correct country routing are restored before retrying.

The endpoint accepts requests only from the configured GitHub Pages origin. Recipient addresses and routing rules are fixed in `Code.gs` and are not accepted from the browser. Reports up to 20 MB are attached to email; larger PDFs are stored in the private Drive folder tree and shared only with the selected recipients before a link is emailed. Unsubmitted drafts remain in the user's browser; submitted PDFs and structured tracker rows are stored centrally. Older JSON files created by previous versions are not automatically deleted.
