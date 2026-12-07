# Google Drive + Master Sheet bridge

This small Google Apps Script bridge is designed for the existing DPP folder and Master Google Sheet. It creates a PDF in the Drive folder and appends one compact row to a tab named **DPP TRACKER**.

## One-time Google authorization

1. Open https://script.google.com/home and create a new project.
2. Replace the starter code with the contents of `Code.gs` in this folder.
3. In `CONFIG.ACCESS_TOKEN`, replace the placeholder with a long random secret (at least 32 characters). Keep it private.
4. Save, then choose **Deploy → New deployment → Web app**.
5. Set **Execute as: Me** and **Who has access: Anyone**. Deploy and approve Google's Drive and Sheets permissions.
6. Copy the Web app URL. Do not paste the access token into a public repository or chat.

The script is preconfigured with the Drive folder ID and spreadsheet ID supplied by the owner. It creates the **DPP TRACKER** tab and its seven headings if the tab does not exist or is empty. It appends records; it does not delete existing data.

## Security

The access token is a shared secret. Do not commit it to GitHub. The website integration should keep it in a server-side Vercel Environment Variable and call the Apps Script URL from a Vercel API route. The Apps Script deployment URL and token are required before live uploads can be enabled.
