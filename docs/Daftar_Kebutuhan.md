# Daftar Kebutuhan Sistem Pesanan Katering

Nama: Lulu Amalia Putri  
NIM: 25781064  
PMI 1326 — Ujian Akhir Praktikum Pemrograman API, Studi Kasus 5

## Kebutuhan fungsional

| ID | Kebutuhan | Bukti rekaman / keputusan akhir |
|---|---|---|
| K-01 | Petugas mencatat pesanan dalam satu sistem, tidak tersebar di papan, buku dan chat. | 00:21–00:26 |
| K-02 | Petugas mencatat menu dengan nama, kategori nasi kotak/prasmanan/kue, harga per porsi dan alergen terdata. | 00:29–00:46 |
| K-03 | Menu yang tidak dijual dinonaktifkan, tidak dihapus. Pesanan baru hanya memakai menu aktif; pesanan lama tetap terbaca. | 00:48–01:02 |
| K-04 | Petugas mencatat nama pemesan, nomor HP, tanggal acara, menu/porsi per menu, alamat pengiriman. | 01:05–01:16 |
| K-05 | Status pesanan terdiri dari baru, dimasak, dikirim dan batal. | 01:19–01:24 |
| K-06 | Daftar dapur diurutkan tanggal acara terdekat (bukan waktu pesan); dikirim dan batal tidak ditampilkan. | 01:25–01:51 |
| K-07 | Petugas dapat meminta saran menu AI melalui cerita acara. Hanya menu aktif yang tidak konflik dengan alergen yang disebut dapat tampil. Sistem menyaring kandidat, kemudian memeriksa ID dan alergen hasil AI ulang. | 01:55–02:23 |
| K-08 | AI hanya memberi rekomendasi; petugas boleh mengganti pilihan, mengisi porsi dan wajib memeriksa data alergi sebelum menyimpan. | 02:24–02:31 |
| K-09 | Ketika AI gagal/lambat, tampilkan pesan dan pencatatan manual tetap berjalan. | 02:34–02:40 |
| K-10 | Riwayat dicari dengan nomor HP, menampilkan menu, tanggal dan status termasuk dikirim atau batal. | 02:41–02:49 |
| K-11 | Aplikasi membutuhkan login petugas; data dan API bisnis tidak bisa diakses tanpa sesi. | 03:08–03:24 (bagian transkrip kurang jelas); login juga diwajibkan oleh soal. |

## Permintaan yang tidak diimplementasikan

- Menghapus menu lama (00:48–01:02) ditolak karena merusak riwayat; pilih nonaktifkan.
- Daftar kerja menurut urutan masuk (01:25–01:40) diganti dengan tanggal acara terdekat.
- Posting foto Instagram otomatis (02:50–02:59) ditolak oleh calon pengguna.
- Penggajian karyawan (03:00–03:07) ditolak; pemilik menghitung sendiri.

## Kebutuhan teknis

- PHP dan MySQL dengan relasi petugas, menu, pesanan dan detail_pesanan.
- API JSON minimal lima endpoint. Operasi data menggunakan prepared statement dan validasi. ID menu dan porsi wajib sah; tanggal/nomor HP divalidasi; penyimpanan pesanan dan detail satu transaksi.
- Login dengan hash kata sandi, sesi server, token CSRF untuk operasi perubahan, respons galat tanpa membocorkan konfigurasi.
- AI diarahkan ke OmniRoute melalui server; API key dan model dipasang hanya di komputer lokal. Timeout 10 detik (keputusan teknis).
- Hasil AI bukan pesanan yang langsung disimpan; data kandidat dan hasil diverifikasi ulang oleh server, lalu petugas memilih dan memeriksa.
- Status mulai baru. Usulan transisi: baru→dimasak, dimasak→dikirim, baru/dimasak→batal; status akhir tidak diubah. Jika tanggal sama, ID menaik sebagai pemecah seri.
- Nama dan harga saat pemesanan disalin ke detail pesanan untuk riwayat. Nomor HP tidak menjadi kunci unik pesanan.
- Satu akun petugas internal digunakan dalam prototipe. Kebijakan multi-peran dan kata sandi khusus tidak dipastikan dari transkrip akhir yang tidak jelas, sehingga tidak diklaim berasal dari rapat.

## Ketertelusuran

| Kebutuhan | Fitur / endpoint |
|---|---|
| K-01, K-04, K-08 | POST orders; halaman Pesanan baru |
| K-02, K-03 | GET/POST/PATCH menus; halaman Daftar menu |
| K-05, K-06 | GET orders, PATCH orders/status; halaman Daftar dapur |
| K-07, K-09 | POST ai/suggest; panel Saran menu |
| K-10 | GET history; halaman Riwayat |
| K-11 | POST login/logout, GET session; semua endpoint bisnis dilindungi |

Sumber: transkrip rapat Katering yang diberikan (00:00–03:34) dan UAS_API_soal/index.html, PMI 1326.
