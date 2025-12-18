# Dashboard Kito Mart

Sebuah panel admin sederhana untuk manajemen data penjualan, produk, karyawan, supplier, dan stok masuk.

## Fitur
- Tabel untuk: `penjualan`, `detailPenjualan`, `produk`, `karyawan`, `supplier`, `stokMasuk`.
- Statistik singkat di dashboard (total dan grafik) menggunakan Chart.js (CDN).
- Modal tambah/edit/hapus untuk setiap tabel.
- Import data (CSV/JSON) via tombol "Import Data" di header tabel.
- Data default ditentukan di `js/data.js` (statis) — cocok untuk demo dan development.

## Struktur proyek (singkat)
- `index.html` — halaman dashboard (grafik + ringkasan).
- `penjualan.html`, `detailPenjualan.html`, `produk.html`, `karyawan.html`, `supplier.html`, `stokMasuk.html` — halaman tabel.
- `css/style.css` — styling responsif sederhana.
- `js/data.js` — sumber data (initSampleData).
- `js/render.js` — render tabel + update dashboard.
- `js/main.js` — logika halaman: modal, import CSV/JSON, chart handling.

## Cara menjalankan
1. Buka file HTML di browser (mis. `index.html` atau `penjualan.html`).
2. Jangan lupa refresh (Ctrl+F5) setelah ubah file JS/CSS.

## Menambahkan / mengubah data statis
- Ubah `initSampleData()` di `js/data.js` untuk memasukkan data statis Anda. Setelah disimpan, reload halaman dan panggil (jika perlu):

```javascript
// di console (DevTools)
loadUserSeed();
renderTable('penjualan');
updateDashboard();
```

## Mengimpor data lewat UI
- Klik tombol "Import Data" di header tabel.
- Pilih tabel target, format (`CSV` atau `JSON`), lalu paste data.
- Mode `Append` (default) atau `Overwrite` tersedia.

