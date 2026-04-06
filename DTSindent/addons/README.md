# Using the formatter in Google Sheets and Excel

Yes — both platforms can host the same logic. This repo shares it in `formatter-core.js`.

## Google Sheets (sidebar)

**Quick use (this spreadsheet only)**

1. Open your sheet → **Extensions** → **Apps Script**.
2. Delete any boilerplate and add **three** project files (click **+**, choose type):
   - **Script** → rename to `Code` → paste `google-sheets/Code.gs`.
   - **HTML** → name **`Sidebar`** → paste `google-sheets/Sidebar.html`.
   - **HTML** → name **`formatter-core`** → paste the **contents** of `google-sheets/formatter-core.html` (this file is a copy of the root `formatter-core.js`; keep them in sync when you change the formatter).
3. Save, reload the spreadsheet. **Mapping formatter** → **Open sidebar**.

**Note:** `Sidebar.html` calls `<?!= include('formatter-core'); ?>`. The included file must be named exactly **`formatter-core`** in Apps Script (file `formatter-core.html`).

**Publishing as a Workspace add-on** (all users in a domain) is a separate process: [Google Workspace add-ons](https://developers.google.com/apps-script/add-ons/overview) (OAuth scopes, review, listing). The same code is the starting point.

## Excel (Office Web Add-in / task pane)

Office add-ins load HTML/JS over **HTTPS**. For local development:

1. Install dev certificates (once), e.g.  
   `npx office-addin-dev-certs install`  
   ([documentation](https://learn.microsoft.com/office/dev/add-ins/overview/learning-path-beginner)).
2. From the folder **`addons/excel-office-addin`**, serve HTTPS on port **3333** (example using [local-ssl-proxy](https://www.npmjs.com/package/local-ssl-proxy) after `npx http-server -p 4333`):

   ```bash
   cd addons/excel-office-addin
   npx --yes http-server . -p 4333 -c-1
   # other terminal:
   npx --yes local-ssl-proxy --source 3333 --target 4333
   ```

   Or use the **Yeoman** / **webpack** dev server from `yo office` if you already use that workflow — point it at this folder and keep port **3333** in `manifest.xml`, or edit `manifest.xml` to match your URL.

3. Sideload the manifest: [Sideload Office Add-ins for testing](https://learn.microsoft.com/office/dev/add-ins/testing/sideload-office-add-ins-for-testing) (Excel desktop: **Insert** → **Add-ins** → **Upload My Add-in** → choose `manifest.xml`).

4. `manifest.xml` uses `https://localhost:3333/taskpane.html`. Change the port/host in **one** place if you use another URL.

**Production:** Host `taskpane.html`, `taskpane.js`, and `formatter-core.js` on any HTTPS static host and update `manifest.xml` accordingly. Store deployment is required for broad distribution ([AppSource](https://learn.microsoft.com/office/dev/store/) optional).

## Keeping formatter logic in sync

- Main web app: `formatter-core.js` (project root).
- Sheets: `addons/google-sheets/formatter-core.html` should match (copy from `formatter-core.js` after edits).
- Excel: `addons/excel-office-addin/formatter-core.js` should match (copy from root `formatter-core.js` after edits).
