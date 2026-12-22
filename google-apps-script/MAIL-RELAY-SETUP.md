# Multi-Gmail Relay Pool Setup (300 Recipients/Day Free)

Your primary sender (`raj.man.anusha@gmail.com`) has Gmail's free limit of **100 recipients/day** (~45–50 Uganda reports/day).
By adding **`rajendra.uganda@gmail.com`** and **`rajendra.uganda85@gmail.com`** as automatic backup relays, total free capacity rises to **300 recipients/day** (~150 Uganda reports/day) with zero cost and direct Gmail deliverability.

## Step 1: Share the Drive Folder (1 minute)
1. Signed in as `raj.man.anusha@gmail.com`, open Google Drive.
2. Right-click **`Civil Checksheet Submissions`** → **Share**.
3. Add both accounts as **Viewer**:
   - `rajendra.uganda@gmail.com`
   - `rajendra.uganda85@gmail.com`
4. Click **Send** (or untick Notify and click **Share**).

## Step 2: Deploy the Relay in Each Backup Gmail Account (2 minutes each)
Repeat these exact steps once in **`rajendra.uganda@gmail.com`** and once in **`rajendra.uganda85@gmail.com`**:

1. Open https://script.google.com/ → **New project**.
2. Name it `Indus Africa Mail Relay`.
3. Replace `Code.gs` with the full contents of **`google-apps-script/MailRelay.gs`**, then **Save**.
4. Click **Deploy → New deployment**.
5. Select type: **Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy** → **Authorize access** (approve Drive read + Send Email for that Gmail account).
7. Copy the deployed **`/exec` URL**.

## Step 3: Add Both Relay URLs to the Main Project (1 minute)
1. Open **`Civil Checksheet Submit Service`** in `raj.man.anusha@gmail.com`.
2. Update `appsscript.json` (already includes `script.external_request`) and `Code.gs`, then deploy a **New version** (approve the one-time external request authorization if prompted).
3. Go to **Project Settings (gear icon) → Script Properties → Add script property**:
   - **Property:** `EMAIL_RELAY_URLS`
   - **Value:** `<RELAY_1_EXEC_URL>,<RELAY_2_EXEC_URL>`
     *(comma-separated, no spaces needed)*
4. Click **Save script properties**.

## Verify
In `Civil Checksheet Submit Service`, run **`checkRelayPoolStatus`** from the editor dropdown — the execution log will display the live remaining daily quota for your primary account and each backup relay.
