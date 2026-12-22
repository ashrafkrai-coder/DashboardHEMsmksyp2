Dashboard PK HEM - SMK Sultan Yahya Petra 2 (PWA 2027)
======================================================

Senarai Fail:
1. index.html            - Halaman utama aplikasi PWA (20 Jawatankuasa HEM).
2. dashboard_hem.html    - Ubah hala ke index.html (untuk pautan lama).
3. manifest.json         - Konfigurasi PWA.
4. sw.js                 - Service Worker (luar talian & pemasangan).
5. code.js               - Pendaftaran Service Worker & butang Pasang Aplikasi.
6. icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png - Ikon PWA.
7. logo smksyp.jpg       - Logo sekolah.
8. Code.gs               - Backend Google Apps Script.

Folder Google Drive:
- Setiap menu jawatankuasa memuat naik ke subfoldernya sendiri (lihat FOLDER_JK dalam Code.gs).
- Biro Disiplin (2.1 - 2.6) berkongsi folder 02.

Kemas Kini Backend:
1. Gantikan Code.gs dalam editor Apps Script dan simpan.
2. Run fungsi benarkanAksesDrive dan semak log: 20 folder patut tersenarai.
3. Project Settings > Script Properties: tambah KOD_PENDAFTARAN (kod rahsia untuk guru mendaftar).
4. Deploy > Manage deployments > Edit > Version: New version > Deploy (URL kekal sama).
5. Pilihan: run pindahkanFailLama untuk memindahkan fail lama dari folder induk.

Log Masuk & Pendaftaran:
- Daftar akaun melalui tab "Daftar Akaun" pada halaman utama, kemudian log masuk.
- Akaun dan hash kata laluan disimpan dalam tab Pengguna HEM 2027 pada Google Sheet.
- Kata laluan di-hash menggunakan PBKDF2-SHA256 (210,000 iterasi); sesi token backend tamat selepas 6 jam.
- Akaun lama yang didaftarkan dengan versi hash SHA-256 terdahulu perlu daftar semula atau reset kata laluan sebelum log masuk.
- Bahan disimpan dalam tab Bahan HEM 2027 dan statistik dalam tab Statistik HEM 2027; halaman memuatkan data awan semasa dibuka.
- Sesi log masuk tamat apabila tab/sesi pelayar ditutup.
- URL Web App Apps Script telah ditetapkan secara lalai dalam index.html.
- Dalam editor Apps Script, pilih fungsi `benarkanAksesDrive` dan klik Run sekali. Benarkan akses Google Drive apabila diminta; fungsi ini menyemak folder muat naik yang ditetapkan dalam Code.gs.
- Deploy Web App sebagai pemilik dan tetapkan akses kepada sesiapa. Selepas perubahan Code.gs atau kebenaran, deploy versi baharu Web App supaya backend menggunakan versi terkini.

Cara Guna & Pasang (Install PWA):
1. Ekstrak semua fail di atas ke dalam satu folder yang sama.
2. Masukkan fail logo sekolah anda bernama "logo smksyp.jpg" ke dalam folder tersebut.
   (Fail ini disertakan dalam pakej.)
3. Muat naik folder tersebut ke hosting HTTPS (contoh: GitHub Pages atau Netlify)
   atau jalankan melalui localhost (contoh: Live Server dalam VS Code).
   *Nota: PWA tidak boleh dipasang jika dibuka terus melalui protokol file://.
4. Buka pautan dalam Chrome/Edge/Safari dan klik "Pasang Aplikasi" atau "Add to Home Screen".

Google Sheets (Pilihan):
- Salin kandungan fail Code.gs ke dalam Apps Script pada Google Sheet anda.
- Deploy sebagai Web App untuk penyelarasan data backend dan pengesahan akaun.
