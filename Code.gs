/**
 * Bahagian belakang Google Apps Script untuk Papan Pemuka HEM SMK Sultan Yahya Petra 2.
 * Fungsi doGet dan doPost dikekalkan kerana diwajibkan oleh Google Apps Script.
 */
const HELAIAN_BAHAN = 'Bahan HEM 2027';
const HELAIAN_STATISTIK = 'Statistik HEM 2027';
const HELAIAN_PENGGUNA = 'Pengguna HEM 2027';

// Folder induk "Jawatankuasa HEM"
const FOLDER_INDUK_ID = '1uhWH4IcIn9pgc5g8Bi1ofJsZzLdreIdW';

// Kunci menu dalam aplikasi -> ID subfolder Google Drive
const FOLDER_JK = {
  'jk-1': '1sHn76o0ufikMz1kB92B28W17DyPkoY53',
  'jk-2': '1XGg1kuxYj_ZXYj4RZjtunta35-qjgBea',
  'jk-3': '1MSTgFKGlU7chlPO4ILtArOQNnFL5ecQF',
  'jk-4': '10OLsm3CN0nULXFGIAymSvuq50PeLXeBF',
  'jk-5': '1wPeogNDEYr048KZ30gEsQetUFG3D1cQz',
  'jk-6': '1kn-eZJT2lA-hMESfPf8zzXTyhS1uwN74',
  'jk-7': '1JTq0e1qM9QBbcITUpH83mkBHAXQTRf_h',
  'jk-8': '1MatLwQ9tG8ZRx2E3jXyyQij9Bpi4CUfr',
  'jk-9': '1iHonGRGz0XhQL7fQtRrANIzXzBMj6NO1',
  'jk-10': '1aaymKssN5n7zRPC8GcVPmx0tj9SqfiaD',
  'jk-11': '1RjKKY1SkBs6zpipf0sUa4v31096A59wY',
  'jk-12': '1ZVhW8535ziRbfW8OTH34LcHZ__IgqYdY',
  'jk-13': '1S3ibuZYCIr_2K697dsadQfuEWJO12CZo',
  'jk-14': '1PXi9xeNxdxg7q1bAIkUdKUswyfhzyY8w',
  'jk-15': '1mbQuqV_xlEm4lpTUlM7d3LZlRxgi8vwE',
  'jk-16': '1rlcAtFemvP7qv3vgqlrlYGKetB6Tuuki',
  'jk-17': '1KJUsud4Y2NZ6B1CeIt4RI68Nk4bf274A',
  'jk-18': '1IKgX1nraMmerOzdjPhqM9ehSbowwY1S0',
  'jk-19': '1SPN-TT8z5Vj8abvrgYsrceEg4aajpYNT',
  'jk-20': '1nYfPn5LL6ZralJWofx7nnpG5Zr1QCOid'
};

// true  = sesiapa yang ada pautan boleh melihat fail.
// false = hanya akaun Google yang diberi akses kepada folder boleh melihat.
const KONGSI_PAUTAN = true;
const HAD_SAIZ_BAIT = 5 * 1024 * 1024;

/** Biro di bawah Disiplin (jk-2-1 hingga jk-2-6) berkongsi folder jk-2. */
function folderUntukModul_(moduleKey) {
  const key = /^jk-2-[1-6]$/.test(String(moduleKey)) ? 'jk-2' : String(moduleKey);
  return Object.prototype.hasOwnProperty.call(FOLDER_JK, key) ? FOLDER_JK[key] : null;
}

/** Elakkan teks pengguna ditafsir sebagai formula dalam Google Sheets. */
function teks_(nilai) {
  const s = String(nilai == null ? '' : nilai);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/**
 * Jalankan sekali daripada editor Apps Script. Meminta kebenaran Google Drive
 * dan menyemak bahawa semua 21 folder boleh dibuka.
 */
function benarkanAksesDrive() {
  Logger.log('Induk: ' + DriveApp.getFolderById(FOLDER_INDUK_ID).getName());
  Object.keys(FOLDER_JK).forEach((key) => {
    try {
      Logger.log(key + ' -> ' + DriveApp.getFolderById(FOLDER_JK[key]).getName());
    } catch (err) {
      Logger.log('GAGAL ' + key + ': ' + err.message);
    }
  });
}

/**
 * Pilihan: jalankan sekali untuk memindahkan fail lama (yang dimuat naik ke
 * folder induk) ke folder jawatankuasa masing-masing. Pautan tidak berubah.
 */
function pindahkanFailLama() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HELAIAN_BAHAN).getDataRange().getValues();
  let jumlah = 0;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][2] !== 'pdf' && rows[i][2] !== 'image') continue;
    const folderId = folderUntukModul_(rows[i][1]);
    const fileId = extractDriveFileId(rows[i][5]);
    if (!folderId || !fileId) continue;
    try {
      const file = DriveApp.getFileById(fileId);
      const induk = file.getParents();
      if (induk.hasNext() && induk.next().getId() === FOLDER_INDUK_ID) {
        file.moveTo(DriveApp.getFolderById(folderId));
        jumlah++;
      }
    } catch (err) {
      Logger.log('Gagal pindah "' + rows[i][3] + '": ' + err.message);
    }
  }
  Logger.log(jumlah + ' fail dipindahkan.');
}

function sediakanHelaian() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const bahanLama = ss.getSheetByName('BahanHEM2027');
  const statistikLama = ss.getSheetByName('StatistikHEM2027');
  const penggunaLama = ss.getSheetByName('PenggunaHEM2027');
  if (bahanLama && !ss.getSheetByName(HELAIAN_BAHAN)) bahanLama.setName(HELAIAN_BAHAN);
  if (statistikLama && !ss.getSheetByName(HELAIAN_STATISTIK)) statistikLama.setName(HELAIAN_STATISTIK);
  if (penggunaLama && !ss.getSheetByName(HELAIAN_PENGGUNA)) penggunaLama.setName(HELAIAN_PENGGUNA);
  if (!ss.getSheetByName(HELAIAN_BAHAN)) {
    const s = ss.insertSheet(HELAIAN_BAHAN);
    s.appendRow(['ID', 'Kunci Modul', 'Jenis', 'Tajuk', 'Penerangan', 'Alamat atau Data', 'Nama Fail', 'Saiz Fail', 'Tarikh Cipta']);
  }
  if (!ss.getSheetByName(HELAIAN_STATISTIK)) {
    const s = ss.insertSheet(HELAIAN_STATISTIK);
    s.appendRow(['Kunci', 'Nilai', 'Tarikh Kemas Kini']);
    const tarikh = new Date();
    s.appendRow(['Jumlah Murid', 0, tarikh]);
    s.appendRow(['Murid Lelaki', 0, tarikh]);
    s.appendRow(['Murid Perempuan', 0, tarikh]);
    s.appendRow(['Hadir Hari Ini', 0, tarikh]);
    s.appendRow(['Tidak Hadir Hari Ini', 0, tarikh]);
  }
  if (!ss.getSheetByName(HELAIAN_PENGGUNA)) {
    const users = ss.insertSheet(HELAIAN_PENGGUNA);
    users.appendRow(['E-mel', 'Nama', 'Garam Keselamatan', 'Hash Kata Laluan', 'Tarikh Daftar', 'Tarikh Log Masuk Terakhir']);
  }
  ss.getSheetByName(HELAIAN_BAHAN).getRange(1, 1, 1, 9).setValues([['ID', 'Kunci Modul', 'Jenis', 'Tajuk', 'Penerangan', 'Alamat atau Data', 'Nama Fail', 'Saiz Fail', 'Tarikh Cipta']]);
  ss.getSheetByName(HELAIAN_STATISTIK).getRange(1, 1, 1, 3).setValues([['Kunci', 'Nilai', 'Tarikh Kemas Kini']]);
  ss.getSheetByName(HELAIAN_PENGGUNA).getRange(1, 1, 1, 6).setValues([['E-mel', 'Nama', 'Garam Keselamatan', 'Hash Kata Laluan', 'Tarikh Daftar', 'Tarikh Log Masuk Terakhir']]);
  const helaianStatistik = ss.getSheetByName(HELAIAN_STATISTIK);
  const dataStatistik = helaianStatistik.getDataRange().getValues();
  const padananKunci = { totalStudents: 'Jumlah Murid', maleStudents: 'Murid Lelaki', femaleStudents: 'Murid Perempuan', presentToday: 'Hadir Hari Ini', absentToday: 'Tidak Hadir Hari Ini' };
  for (let i = 1; i < dataStatistik.length; i++) {
    if (padananKunci[dataStatistik[i][0]]) helaianStatistik.getRange(i + 1, 1).setValue(padananKunci[dataStatistik[i][0]]);
  }
}

function sediakanJikaPerlu_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const lengkap = () => [HELAIAN_BAHAN, HELAIAN_STATISTIK, HELAIAN_PENGGUNA].every((n) => ss.getSheetByName(n));
  if (lengkap()) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!lengkap()) sediakanHelaian();
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  sediakanJikaPerlu_();
  const action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'getAll';
  const pengguna = sahkanSesi_(e && e.parameter ? e.parameter.token : '');
  if (!pengguna) return binaRespons({ ok: false, sesiTamat: true, error: 'Sesi tidak sah. Sila log masuk semula.' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (action === 'getStats') {
    const rows = ss.getSheetByName(HELAIAN_STATISTIK).getDataRange().getValues();
    const stats = {};
    for (let i = 1; i < rows.length; i++) {
      stats[rows[i][0]] = rows[i][1];
    }
    const statistik = { totalStudents: stats['Jumlah Murid'] || 0, maleStudents: stats['Murid Lelaki'] || 0, femaleStudents: stats['Murid Perempuan'] || 0, presentToday: stats['Hadir Hari Ini'] || 0, absentToday: stats['Tidak Hadir Hari Ini'] || 0 };
    return binaRespons({ ok: true, stats: statistik });
  }

  const rows = ss.getSheetByName(HELAIAN_BAHAN).getDataRange().getValues();
  const items = [];
  for (let i = 1; i < rows.length; i++) {
    items.push({
      id: String(rows[i][0]),
      moduleKey: rows[i][1],
      type: rows[i][2],
      title: rows[i][3],
      description: rows[i][4],
      url: rows[i][5],
      fileName: rows[i][6],
      fileSize: rows[i][7],
      createdAt: rows[i][8]
    });
  }
  return binaRespons({ ok: true, items: items });
}

function doPost(e) {
  sediakanJikaPerlu_();
  const payload = e && e.parameter && e.parameter.payload
    ? JSON.parse(e.parameter.payload)
    : JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (payload.action === 'register' || payload.action === 'login') {
    return urusPengesahan_(ss, payload);
  }
  if (payload.action === 'getAuthSalt') {
    const email = String(payload.email || '').trim().toLowerCase();
    const rows = ss.getSheetByName(HELAIAN_PENGGUNA).getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).toLowerCase() === email) return binaRespons({ ok: true, salt: String(rows[i][2]) });
    }
    return binaRespons({ ok: false, error: 'E-mel atau kata laluan tidak tepat.' });
  }

  const pengguna = sahkanSesi_(payload.token);
  if (!pengguna) return binaRespons({ ok: false, sesiTamat: true, error: 'Sesi tidak sah. Sila log masuk semula.' });

  if (payload.action === 'addItem') {
    const sheet = ss.getSheetByName(HELAIAN_BAHAN);
    const d = payload.item;
    if (!d || !d.id || !d.moduleKey || !d.title || !['pdf', 'image', 'link'].includes(d.type)) return binaRespons({ ok: false, error: 'Maklumat bahan tidak sah.' });

    const folderId = folderUntukModul_(d.moduleKey);
    if (!folderId) return binaRespons({ ok: false, error: 'Folder untuk menu ini tidak ditetapkan.' });

    let fileUrl = String(d.url || '');
    let file = null;
    if (d.type === 'link') {
      if (!/^https?:\/\//i.test(fileUrl)) return binaRespons({ ok: false, error: 'Pautan mesti bermula dengan http:// atau https://' });
    } else {
      const dataUrlMatch = fileUrl.match(/^data:([^;,]+);base64,([\s\S]*)$/);
      if (!dataUrlMatch) return binaRespons({ ok: false, error: 'Data fail tidak sah.' });
      const mime = dataUrlMatch[1];
      const jenisSah = d.type === 'pdf' ? mime === 'application/pdf' : /^image\//.test(mime);
      if (!jenisSah) return binaRespons({ ok: false, error: 'Fail tidak sepadan dengan jenis bahan yang dipilih.' });
      try {
        const bytes = Utilities.base64Decode(dataUrlMatch[2]);
        if (bytes.length > HAD_SAIZ_BAIT) return binaRespons({ ok: false, error: 'Saiz fail melebihi 5MB.' });
        const blob = Utilities.newBlob(bytes, mime, d.fileName || 'fail');
        file = DriveApp.getFolderById(folderId).createFile(blob);
        if (KONGSI_PAUTAN) {
          try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (_) {}
        }
        fileUrl = file.getUrl();
      } catch (err) {
        return binaRespons({ ok: false, error: 'Gagal muat naik ke Google Drive: ' + err.message });
      }
    }

    sheet.appendRow([teks_(d.id), d.moduleKey, d.type, teks_(d.title), teks_(d.description), fileUrl, teks_(d.fileName), Number(d.fileSize) || 0, teks_(d.createdAt || new Date().toISOString())]);
    return binaRespons({ ok: true, url: fileUrl });
  }

  if (payload.action === 'deleteItem') {
    const sheet = ss.getSheetByName(HELAIAN_BAHAN);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const data = sheet.getDataRange().getValues();
      for (let i = data.length - 1; i >= 1; i--) {
        if (String(data[i][0]) === String(payload.id)) {
          // Hanya fail yang dimuat naik dibuang. Fail Drive yang sekadar dipaut tidak disentuh.
          if (data[i][2] === 'pdf' || data[i][2] === 'image') {
            try {
              const fileId = extractDriveFileId(data[i][5]);
              if (fileId) DriveApp.getFileById(fileId).setTrashed(true);
            } catch (_) {}
          }
          sheet.deleteRow(i + 1);
          return binaRespons({ ok: true });
        }
      }
      return binaRespons({ ok: false, error: 'Rekod tidak ditemui.' });
    } finally {
      lock.releaseLock();
    }
  }

  if (payload.action === 'editItem') {
    const tajuk = String(payload.title || '').trim();
    if (!tajuk) return binaRespons({ ok: false, error: 'Tajuk tidak boleh kosong.' });
    const sheet = ss.getSheetByName(HELAIAN_BAHAN);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const data = sheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(payload.id)) {
          sheet.getRange(i + 1, 4, 1, 2).setValues([[teks_(tajuk), teks_(String(payload.description || '').trim())]]);
          return binaRespons({ ok: true });
        }
      }
      return binaRespons({ ok: false, error: 'Rekod tidak ditemui.' });
    } finally {
      lock.releaseLock();
    }
  }

  if (payload.action === 'updateStats') {
    const sheet = ss.getSheetByName(HELAIAN_STATISTIK);
    const s = payload.stats || {};
    const now = new Date().toISOString();
    const baris = [['Kunci', 'Nilai', 'Tarikh Kemas Kini']].concat(
      [['Jumlah Murid', 'totalStudents'], ['Murid Lelaki', 'maleStudents'], ['Murid Perempuan', 'femaleStudents'], ['Hadir Hari Ini', 'presentToday'], ['Tidak Hadir Hari Ini', 'absentToday']]
        .map((medan) => [medan[0], Math.max(0, Number(s[medan[1]]) || 0), now])
    );
    sheet.getRange(1, 1, baris.length, 3).setValues(baris);
    return binaRespons({ ok: true });
  }

  return binaRespons({ ok: false, error: 'Tindakan tidak dikenali.' });
}

function urusPengesahan_(ss, payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  const passwordHash = String(payload.passwordHash || '').trim();
  const salt = String(payload.salt || '').trim();
  const name = String(payload.name || '').trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[a-f0-9]{64}$/i.test(passwordHash)) {
    return binaRespons({ ok: false, error: 'Maklumat e-mel atau kata laluan tidak sah.' });
  }

  const sheet = ss.getSheetByName(HELAIAN_PENGGUNA);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const rows = sheet.getDataRange().getValues();
    let rowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]).toLowerCase() === email) { rowIndex = i + 1; break; }
    }

    if (payload.action === 'register') {
      // Tetapkan KOD_PENDAFTARAN dalam Project Settings > Script Properties.
      const kod = PropertiesService.getScriptProperties().getProperty('KOD_PENDAFTARAN');
      if (!kod || String(payload.kodDaftar || '').trim() !== kod.trim()) {
        return binaRespons({ ok: false, error: 'Kod pendaftaran sekolah tidak tepat.' });
      }
      if (name.length < 2 || name.length > 100 || !/^[a-f0-9]{32}$/i.test(salt)) {
        return binaRespons({ ok: false, error: 'Nama, garam keselamatan atau kata laluan tidak sah.' });
      }
      if (rowIndex !== -1) return binaRespons({ ok: false, error: 'E-mel ini sudah didaftarkan. Sila log masuk.' });
      sheet.appendRow([teks_(email), teks_(name), salt, hashSimpan_(passwordHash), new Date(), '']);
      return binaRespons({ ok: true, message: 'Pendaftaran berjaya.' });
    }

    if (rowIndex === -1) return binaRespons({ ok: false, error: 'E-mel atau kata laluan tidak tepat.' });
    const user = rows[rowIndex - 1];
    const tersimpan = String(user[3]);
    const lama = tersimpan.indexOf('s2:') !== 0;
    if (tersimpan !== (lama ? passwordHash : hashSimpan_(passwordHash))) return binaRespons({ ok: false, error: 'E-mel atau kata laluan tidak tepat.' });
    // Akaun lama dinaik taraf secara automatik semasa log masuk.
    if (lama) sheet.getRange(rowIndex, 4).setValue(hashSimpan_(passwordHash));
    sheet.getRange(rowIndex, 6).setValue(new Date());
    const token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
    CacheService.getScriptCache().put('session:' + token, JSON.stringify({ email: email, name: String(user[1]) }), 21600);
    return binaRespons({ ok: true, token: token, user: { email: email, name: String(user[1]) } });
  } finally {
    lock.releaseLock();
  }
}

/** Hash sekali lagi di pelayan supaya nilai dalam Sheet tidak boleh terus digunakan untuk log masuk. */
function hashSimpan_(hash) {
  return 's2:' + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, hash)
    .map((b) => ('0' + (b & 255).toString(16)).slice(-2)).join('');
}

function sahkanSesi_(token) {
  if (!token) return null;
  const value = CacheService.getScriptCache().get('session:' + token);
  return value ? JSON.parse(value) : null;
}

function binaRespons(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function extractDriveFileId(url) {
  if (!url) return null;
  const m = String(url).match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  const m2 = String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2) return m2[1];
  return null;
}
