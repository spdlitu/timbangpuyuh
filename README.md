# Dashboard Live Timbang Puyuh 2026

Dashboard pemantauan (3D, animasi, rolling numbers) untuk sheet **Puyuh Replacement 2026**. Dihos di GitHub Pages.

## Sambung data live (sekali je)
1. Buka sheet > **Extensions > Apps Script**.
2. Tampal isi `apps-script/Code.gs`, Save.
3. **Deploy > New deployment > Web app**. Execute as: *Me*, Who has access: *Anyone*. Authorize.
4. Salin URL `.../exec`, tampal dalam `config.js` (`API_URL`). Commit.

Kalau `API_URL` kosong atau API gagal, status jadi merah dan dashboard kekal dengan data terakhir.

Hanya ringkasan tab UTAMA dan KEMATIAN dikeluarkan oleh API; berat individu dan senarai editor tak didedahkan. Data refresh setiap 30 saat (cache Apps Script 20 saat).
