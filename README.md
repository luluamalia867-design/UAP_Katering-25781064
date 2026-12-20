# Dapur Pesanan — Sistem Pesanan Katering

Ujian Akhir Praktikum Pemrograman API (PMI 1326)  
Kasus 5: Katering  
Nama: Lulu Amalia Putri  
NIM: 25781064

Aplikasi internal petugas. PHP 8+, MySQL/MariaDB, JavaScript tanpa framework. AI melalui OmniRoute hanya berjalan di server.

## Cara menjalankan di Laragon (Windows)

1. Tutup XAMPP jika sedang berjalan agar port Apache/MySQL tidak bertabrakan.
2. Ekstrak ZIP. Pastikan folder proyek bernama `katering` dan letaknya `C:\laragon\www\katering`. Di dalamnya langsung ada `index.php`, `database.sql`, `api`, `app`, dan `assets`.
3. Buka Laragon dan klik **Start All**. Pastikan Apache dan MySQL aktif.
4. Klik **Database** di Laragon (biasanya HeidiSQL), sambungkan ke MySQL lokal. Buka `database.sql` di HeidiSQL lewat File > Load SQL file, kemudian jalankan. Alternatif: import file tersebut lewat phpMyAdmin. File SQL sudah membuat database `db_katering` beserta tabel dan data contoh. Jika database sudah ada, gunakan database khusus ini dan jangan menghapus data penting.
5. Buka Chrome: **http://localhost/katering/**.
6. Login akun demo lokal:
   - Nama pengguna: `admin`
   - Kata sandi: `KateringDemo2026!`

Jika database memiliki password root atau port khusus, ubah konfigurasi lokal seperti langkah berikut. Ekstensi PHP yang diperlukan: `pdo_mysql`, `mbstring`, `curl`; cURL dibutuhkan khusus AI. Akun demo untuk ujian lokal, bukan untuk penggunaan produksi.

## Mengaktifkan AI OmniRoute

1. Di folder `app`, salin `config.local.php.example` menjadi **config.local.php** (pastikan ekstensi .php, bukan .php.txt).
2. Buka salinan dengan VS Code. Isi `ai_key` dan `ai_model` persis dari ruang ujian. Jangan memakai key contoh, jangan kirim key ke browser, jangan tunjukkan key ketika presentasi.

```php
<?php
return [
    'db_host' => '127.0.0.1',
    'db_port' => '3306',
    'db_name' => 'db_katering',
    'db_user' => 'root',
    'db_pass' => '',
    'ai_key' => 'ISI_KEY_DI_KOMPUTER_SENDIRI',
    'ai_model' => 'ISI_NAMA_MODEL_DARI_DOSEN',
];
```

Endpoint server: `https://omni.ib-center.com/v1/chat/completions`.
File config lokal sudah dikecualikan oleh `.gitignore`. Jangan ikutkan dalam ZIP pengumpulan atau commit. Aplikasi masih bisa digunakan tanpa AI. Jika token/model tidak valid, layanan lambat (timeout 10 detik) atau tidak ada internet, aplikasi menampilkan pesan dan petugas memilih menu manual.

Untuk Apache, folder `app` diblokir akses HTTP langsung menggunakan .htaccess. Gunakan Apache Laragon saat ujian. Bila konfigurasi PHP/Apache berbeda, pastikan konfigurasi lokal tidak dapat dilayani sebagai berkas mentah.

## Isi proyek

- `index.php`, `assets/`: antarmuka web.
- `api/index.php`: router endpoint.
- `app/bootstrap.php`: fungsi sesi, validasi, koneksi, penyaringan alergen.
- `app/config.php`: konfigurasi basis data dan endpoint AI (tanpa key).
- `database.sql`: skema MySQL dan data demo.
- `docs/Daftar_Kebutuhan.md`: kebutuhan dari rapat dan keputusan akhir.
- `docs/Daftar_Endpoint.md`: metode, URL, contoh request/response.
- `docs/Skenario_Uji.md`: uji penerimaan dan panduan demo.
- `Katering_25781064.postman_collection.json`: impor Postman untuk mencoba endpoint (mulai Login).

## Alur demonstrasi

1. Login, lalu tambah menu dan lihat kategori, harga, alergen. Nonaktifkan menu yang pernah dipesan.
2. Buat pesanan baru: nama, HP, tanggal acara, alamat dan porsi; masukkan cerita acara dan alergen. Coba AI, periksa hasil, pilih/ganti menu, lalu centang pemeriksaan alergen dan simpan.
3. Buat pesanan tanggal lebih dekat: urutan daftar dapur mengikuti tanggal, bukan waktu masuk.
4. Ubah Baru → Dimasak → Dikirim. Pesanan dikirim/batal hilang dari daftar dapur.
5. Cari nomor HP yang sama di Riwayat: pesanan lama masih ada, termasuk menu yang dinonaktifkan.
6. Uji AI gagal/tanpa key: pesan tampil dan pencatatan manual tetap dapat dilakukan.

## Pengumpulan Git

Di folder `katering` buka Terminal Laragon, gunakan repositori yang ditentukan dosen. Sebelum commit jalankan `git status` dan pastikan `app/config.local.php` tidak tercantum. Jangan menyalin kredensial AI ke JavaScript, README, Postman, SQL, tangkapan layar, atau riwayat Git.

## Catatan pengujian

Data menu bawaan hanya data contoh demonstrasi; isi alergen bukan verifikasi resep nyata. Filter AI bukan jaminan aman bagi pelanggan. Petugas harus memeriksa kembali bahan dan informasi kontak silang.

Dokumen kebutuhan dan kasus uji adalah rancangan. Pengujian end-to-end PHP/MySQL dan OmniRoute harus dilakukan di Laragon dengan API key/model resmi. Jangan mengklaim kasus lulus sebelum menjalankannya.
