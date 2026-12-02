// Backend for the GitHub Pages version of the Naughty/Nice bandit.
// Paste into Extensions > Apps Script of the Google Sheet, then Deploy > New deployment > Web app
// (Execute as: Me, Who has access: Anyone). The sheet tab "Results" is created automatically.

const MAX_SPINS = 3;
const SHEET_NAME = 'Results';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['Key', 'First Name', 'Last Name', 'Result', 'Spins', 'Spun At']);
  }
  return sh;
}

function rows_() {
  const values = sheet_().getDataRange().getValues();
  return values.slice(1).map((r, i) => ({
    row: i + 2,
    key: String(r[0]),
    first: r[1],
    last: r[2],
    result: r[3],
    spins: Number(r[4]) || 0,
    spunAt: r[5] ? new Date(r[5]).getTime() : 0,
  }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Collapse spaces, cap length, and strip leading characters a spreadsheet would treat as a formula.
function clean_(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().replace(/^[=+\-@]+/, '').slice(0, 40);
}

// "jane q doe" -> { first: "Jane", last: "Q Doe" }
function split_(name) {
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  const parts = name.split(' ').filter(Boolean).map(cap);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
}

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'list') {
    return json_(rows_().map((r) => ({ key: r.key, first: r.first, last: r.last, result: r.result, spunAt: r.spunAt })));
  }
  if (action === 'me') {
    const name = clean_(e.parameter.name);
    if (!name) return json_({ error: 'Please enter your name.' });
    const key = name.toLowerCase();
    const found = rows_().find((r) => r.key === key);
    const used = found ? found.spins : 0;
    return json_({ key, ...split_(name), result: found ? found.result : null, spinsLeft: Math.max(0, MAX_SPINS - used) });
  }
  return json_({ error: 'Unknown action.' });
}

// The verdict is picked here, not in the browser, and the lock stops two tabs from beating the spin limit.
function doPost(e) {
  const body = JSON.parse((e.postData && e.postData.contents) || '{}');
  const name = clean_(body.name);
  if (!name) return json_({ error: 'Please enter your name.' });
  const key = name.toLowerCase();
  const { first, last } = split_(name);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const found = rows_().find((r) => r.key === key);
    if (found && found.spins >= MAX_SPINS) {
      return json_({ error: `No spins left! You've used all ${MAX_SPINS}.`, exhausted: true, spinsLeft: 0 });
    }
    const result = Math.random() < 0.5 ? 'Nice' : 'Naughty';
    const now = new Date();
    const spins = (found ? found.spins : 0) + 1;
    if (found) {
      sheet_().getRange(found.row, 4, 1, 3).setValues([[result, spins, now]]);
    } else {
      sheet_().appendRow([key, first, last, result, spins, now]);
    }
    return json_({ result, reels: [result, result, result], first, last, spinsLeft: MAX_SPINS - spins });
  } finally {
    lock.releaseLock();
  }
}
