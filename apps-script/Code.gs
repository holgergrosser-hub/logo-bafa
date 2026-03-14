/**
 * Minimal Apps Script API backend for Netlify UI.
 *
 * Setup:
 * 1) Script properties: set API_TOKEN
 * 2) Deploy as Web App: Execute as Me, access: Anyone (or Anyone with Google Account)
 * 3) Ensure the executing account has access to the target Drive folder.
 */

function doPost(e) {
  try {
    var body = parseJsonBody_(e);
    var token = String(body.token || '').trim();
    var expected = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
    if (!expected) throw new Error('Server not configured: missing API_TOKEN');
    if (!token || token !== expected) throw new Error('Unauthorized');

    var action = String(body.action || '').trim();
    if (action !== 'insertLogoInFolderDocs') throw new Error('Unknown action');

    var folderId = String(body.folderId || '').trim();
    if (!folderId) throw new Error('folderId missing');

    var placeholder = String(body.placeholder || '{{LOGO_URL}}').trim() || '{{LOGO_URL}}';

    var logoDataUrl = String(body.logoDataUrl || '').trim();
    var logoBlob = dataUrlToBlob_(logoDataUrl);

    var result = insertLogoIntoDocsInFolder_(folderId, placeholder, logoBlob);
    return json_(result);

  } catch (err) {
    return json_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function insertLogoIntoDocsInFolder_(folderId, placeholder, logoBlob) {
  var folder = DriveApp.getFolderById(folderId);

  var scannedDocs = 0;
  var processedDocs = 0;
  var errors = [];

  function processFolder_(f) {
    var files = f.getFiles();
    while (files.hasNext()) {
      var file = files.next();
      try {
        if (file.getMimeType() !== MimeType.GOOGLE_DOCS) continue;
        scannedDocs++;
        var docId = file.getId();
        var doc = DocumentApp.openById(docId);
        var changed = replacePlaceholderWithImage_(doc, placeholder, logoBlob);
        doc.saveAndClose();
        if (changed) processedDocs++;
      } catch (e) {
        errors.push(file.getName() + ': ' + e);
      }
    }

    var subs = f.getFolders();
    while (subs.hasNext()) processFolder_(subs.next());
  }

  processFolder_(folder);

  return {
    ok: true,
    scannedDocs: scannedDocs,
    processedDocs: processedDocs,
    errors: errors
  };
}

function replacePlaceholderWithImage_(doc, placeholder, logoBlob) {
  var regex = escapeRegExp_(placeholder);

  var changed = false;

  var header = doc.getHeader();
  if (header) {
    changed = replaceInContainer_(header, regex, placeholder, logoBlob) || changed;
  }
  var body = doc.getBody();
  changed = replaceInContainer_(body, regex, placeholder, logoBlob) || changed;

  return changed;
}

function replaceInContainer_(container, regex, placeholderLiteral, logoBlob) {
  var changed = false;
  while (true) {
    var search = container.findText(regex);
    if (!search) break;

    var el = search.getElement();
    var start = search.getStartOffset();
    if (start == null) break;

    var text = el.asText();

    var para = el.getParent().asParagraph();
    var img = para.insertInlineImage(start, logoBlob);

    var MAX_W = 200;
    var MAX_H = 100;
    var w = img.getWidth();
    var h = img.getHeight();
    if (w && h) {
      var r = w / h;
      if (w > MAX_W) { w = MAX_W; h = w / r; }
      if (h > MAX_H) { h = MAX_H; w = h * r; }
      img.setWidth(w).setHeight(h);
    }

    text.deleteText(start, start + placeholderLiteral.length - 1);
    changed = true;
  }
  return changed;
}

function dataUrlToBlob_(dataUrl) {
  if (!dataUrl || dataUrl.indexOf('data:') !== 0) throw new Error('logoDataUrl invalid');

  var m = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!m) throw new Error('logoDataUrl invalid');

  var mime = m[1];
  var b64 = m[2];
  var bytes = Utilities.base64Decode(b64);
  return Utilities.newBlob(bytes, mime, 'logo');
}

function parseJsonBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  return JSON.parse(e.postData.contents);
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function escapeRegExp_(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
