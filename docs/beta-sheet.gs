// Deploy as a web app. Configure BETA_SHEET_SECRET and SPREADSHEET_ID in Script Properties.
// Do not add doGet: signups must use authenticated POSTs.
function doPost(e) {
  function response(success) {
    return ContentService.createTextOutput(JSON.stringify({ success: success })).setMimeType(ContentService.MimeType.JSON);
  }
  try {
    if (!e || !e.postData || e.postData.contents.length > 4096) return response(false);
    const data = JSON.parse(e.postData.contents);
    const properties = PropertiesService.getScriptProperties();
    const secret = properties.getProperty('BETA_SHEET_SECRET');
    if (!secret || data.secret !== secret) return response(false);
    if (typeof data.email !== 'string' || data.email.length > 254 || !/^[A-Za-z0-9][^\s@]*@[^\s@]+\.[^\s@]+$/.test(data.email) || /[\r\n]/.test(data.email) || !['android', 'both'].includes(data.platform)) return response(false);
    const sheetId = properties.getProperty('SPREADSHEET_ID');
    if (!sheetId) return response(false);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return response(false);
    try {
      const sheet = SpreadsheetApp.openById(sheetId).getSheets()[0];
      // First column is email; avoid duplicate submissions.
      const exists = sheet.getLastRow() > 0 && sheet.getRange(1, 1, sheet.getLastRow(), 1).createTextFinder(data.email).matchEntireCell(true).matchCase(false).findNext();
      if (!exists) sheet.appendRow([data.email, data.platform, new Date()]);
      return response(true);
    } finally { lock.releaseLock(); }
  } catch (_) { return response(false); }
}
