SISTEM USAHA PRODUKSI V3.7.0

CARA DEPLOY MANUAL KE NETLIFY
1. Ekstrak ZIP ini terlebih dahulu.
2. Buka Netlify dan masuk ke situs yang ingin digunakan.
3. Buka menu Deploys.
4. Pada area manual deploy / deploy manually, seret folder hasil ekstrak (folder yang berisi index.html, app.js, manifest.json, sw.js, dan folder icons).
5. Tunggu sampai status deploy Published.
6. Buka URL situs Netlify. Jika masih tampilan lama, tutup tab/aplikasi lama, buka URL langsung di Chrome, lalu muat ulang.

PENTING
- Jangan hapus data situs lama sebelum ekspor cadangan bila masih ada data penting.
- Data aplikasi baru disimpan lokal di browser/perangkat (IndexedDB), tidak otomatis tersinkron ke perangkat lain.
- Untuk cadangan, buka Pengaturan > Unduh cadangan.
- Foto katalog diperkecil sebelum disimpan.
- Gunakan HTTPS Netlify agar fitur PWA/service worker dapat berjalan.

Isi paket: index.html, app.js, manifest.json, sw.js, icons/icon.svg.
