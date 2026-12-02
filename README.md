# Naughty or Nice Bandit

Players type their name, pull the lever, and land on the shared Naughty / Nice list. Results are stored in a Google Sheet. Everyone gets 3 spins, and their latest spin is the one shown.

## Setup (one time)

1. **Google Sheet**: Sign in to Google as prakhxr7@gmail.com and create a new Google Sheet (e.g. "Naughty or Nice").
2. In the sheet: **Extensions > Apps Script**. Delete the starter code, paste everything from `google-apps-script/Code.gs`, and click **Save**.
3. **Deploy > New deployment**. Click the gear, choose **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy**, approve the permission prompt, and copy the **Web app URL** (it ends in `/exec`).
4. Open `config.js` in this folder and paste that URL between the quotes for `sheetApiUrl`. You can also change `title`, the heading shown at the top of the page.
5. **GitHub**: create a new **public** repository (e.g. `xmas-bandit`). Choose **Add file > Upload files** and drag in everything in this folder **except** `google-apps-script/` and this README if you don't want them public. Commit.
6. Repository **Settings > Pages**: Source **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
7. After about a minute, the game is at `https://<your-github-username>.github.io/xmas-bandit/`.

## Notes

- The "Results" tab in the sheet is created automatically on the first spin. To reset the game, delete its rows (keep the header row).
- Names aren't verified, so anyone with the link can type any name. The 3-spin limit counts per typed name.
- The sheet's web app URL is visible in `config.js`. It only lets people spin and read the list. Never paste anything sensitive into the sheet.
