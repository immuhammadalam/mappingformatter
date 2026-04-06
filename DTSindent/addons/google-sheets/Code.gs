/**
 * Bound script: Extensions → Apps Script, paste this + Sidebar.html + formatter-core.html
 * Or deploy as Sheets add-on (Google Workspace Marketplace) after OAuth review.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Mapping formatter")
    .addItem("Open sidebar", "showSidebar")
    .addToUi();
}

function showSidebar() {
  const html = HtmlService.createTemplateFromFile("Sidebar")
    .evaluate()
    .setTitle("Mapping comment indenter")
    .setWidth(420);
  SpreadsheetApp.getUi().showSidebar(html);
}

/** Include another HTML file’s raw contents (for shared JS). File name without .html */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
