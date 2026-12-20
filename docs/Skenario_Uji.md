# Skenario Uji dan Demonstrasi

Lulu Amalia Putri — 25781064

**Belum dilaksanakan pada server PHP/MySQL/OmniRoute.** Isi hasil aktual ketika menjalankan di Laragon. Data contoh di bawah bukan data pelanggan nyata.

| ID | Uji | Hasil yang diharapkan |
|---|---|---|
| U01 | Buka daftar menu tanpa login | HTTP 401 |
| U02 | Login admin dengan sandi demo, dan coba sandi salah | Berhasil untuk sandi benar, 401 sandi salah |
| U03 | Tambah menu kategori Kue harga positif dan alergen | 201; menu tampil aktif |
| U04 | Coba menu harga 0/kategori di luar pilihan | 422 |
| U05 | Buat pesanan tanggal 27 dan 25 Des dengan nomor HP sama | Dua pesanan tercatat; 25 Des lebih dahulu walau dibuat belakangan |
| U06 | Pilih menu aktif, isi porsi 20 dan konfirmasi petugas | 201, status baru, total porsi benar |
| U07 | Buat pesanan porsi 0 / tanpa pemeriksaan alergi | 422, tidak ada pesanan parsial |
| U08 | Nonaktifkan menu yang pernah dipesan | Menu hilang dari pilihan baru, pesanan lama masih terbaca |
| U09 | POST pesanan mengandung menu nonaktif | 409 |
| U10 | Cerita alergi udang; input menu udang | 422, tidak ada order |
| U11 | AI dengan model/key resmi dan cerita alergi udang | Saran hanya dari kandidat aktif, tidak konflik dengan alergen; petugas masih memilih |
| U12 | AI sengaja tanpa konfigurasi atau koneksi internet | Pesan fallback muncul, menu manual bisa ditambahkan dan pesanan tersimpan |
| U13 | Status baru ke dimasak, kemudian dikirim | Setelah dikirim tidak muncul di daftar dapur |
| U14 | Batalkan pesanan baru | Pesanan tidak tampil di daftar dapur |
| U15 | Cari HP pada pesanan selesai/batal | Seluruh riwayat dan nama menu lama tetap tampil |
| U16 | Coba PATCH pesanan dikirim kembali ke baru | 409 |
| U17 | POST tanpa CSRF setelah login | 403 |
| U18 | Logout dan akses menu lagi | HTTP 401 |

## Penjelasan demo singkat

"Sistem ini dibuat dari hasil rapat kebutuhan katering. Petugas login, mengelola menu, dan mencatat pesanan. Daftar dapur diurutkan berdasarkan tanggal acara. Menu yang berhenti dijual hanya dinonaktifkan agar riwayat tidak rusak. AI menyarankan menu dari cerita acara, tetapi daftar kandidat sudah disaring berdasarkan status aktif dan alergen. Jawaban AI diperiksa ulang dan tidak otomatis disimpan. Jika AI gagal, petugas tetap bisa memilih manual. Data tersimpan dalam MySQL, dengan tabel pesanan dan detail agar satu pesanan bisa berisi lebih dari satu menu."

## Contoh perubahan kecil saat ditanya dosen

- Ubah timeout AI: `CURLOPT_TIMEOUT` di `api/index.php`.
- Ubah batas jumlah porsi: `intField(...,1,100000,...)` di endpoint POST orders dan atribut max di `assets/app.js`.
- Ubah label status: objek `statusNames` di `assets/app.js`.
- Tambah kategori: sinkronkan ENUM MySQL, validasi menuInput(), dan pilihan kategori di index.php.
- Ubah urutan kerja: SQL GET orders menggunakan ORDER BY tanggal_acara ASC,id ASC. Jangan mengganti dengan waktu masuk tanpa perubahan kebutuhan.
