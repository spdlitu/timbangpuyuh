/**
 * API JSON untuk Dashboard Live Timbang Puyuh.
 * Pasang dalam sheet "Puyuh Replacement 2026": Extensions > Apps Script,
 * tampal fail ni, Deploy > New deployment > Web app
 *   Execute as: Me | Who has access: Anyone
 * Salin URL /exec ke config.js (API_URL).
 *
 * Hanya data ringkasan UTAMA + KEMATIAN dikeluarkan. Berat individu
 * dan senarai editor TIDAK didedahkan.
 */
var BAKA = ['FML', 'FFL', 'AWJ', 'ENG', 'IND', 'JQ'];
var LABEL = ['D0', 'D7', 'D14', 'D21', 'D28'];

function doGet() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('puyuh');
  if (hit) return out_(hit);
  var json = JSON.stringify(buildData_());
  cache.put('puyuh', json, 20); // cache 20 saat
  return out_(json);
}

function out_(json) {
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function num_(v) {
  if (v === '' || v === null || v === '-' || v === undefined) return null;
  var n = Number(v);
  return isNaN(n) ? null : n;
}

function group_(row, start) {
  var o = {};
  BAKA.forEach(function (b, i) { o[b] = num_(row[start + i]); });
  return o;
}

function fmtDate_(d) {
  if (d instanceof Date) return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
  return String(d || '');
}

function buildData_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var u = ss.getSheetByName('UTAMA').getRange('A2:AK6').getValues();
  var utama = u.map(function (r, i) {
    return {
      label: LABEL[i],
      tarikh: fmtDate_(r[0]),
      purata: group_(r, 1),
      terima: group_(r, 7),
      hidup: group_(r, 13),
      mortaliti: group_(r, 19),
      pertambahan: group_(r, 25),
      keseragaman: group_(r, 31)
    };
  });

  var k = ss.getSheetByName('KEMATIAN');
  var sum = k.getRange('C4:H7').getValues();
  var rows = k.getRange('A9:H128').getValues();
  var harian = [];
  rows.forEach(function (r) {
    if (r[0] === '') return;
    harian.push({ tarikh: fmtDate_(r[0]), hari: num_(r[1]), mati: group_(r, 2) });
  });

  return {
    updated: new Date().toISOString(),
    baka: BAKA,
    utama: utama,
    kematian: {
      terima: group_(sum[0], 0),
      mati: group_(sum[1], 0),
      hidup: group_(sum[2], 0),
      mortaliti: group_(sum[3], 0),
      harian: harian
    }
  };
}
