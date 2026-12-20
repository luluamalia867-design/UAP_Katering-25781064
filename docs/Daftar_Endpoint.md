# Daftar Endpoint API Katering

Lulu Amalia Putri (25781064) — UAS PMI 1326

Base URL: `http://localhost/katering/api/index.php`. Router memakai parameter `r` agar tidak memerlukan pengaturan URL rewrite. Semua contoh jawaban merupakan format yang dirancang, bukan hasil pengujian aktual.

Setiap endpoint kecuali login membutuhkan cookie sesi. GET session menyediakan token CSRF dan data petugas. Untuk POST/PATCH selain login, gunakan header `X-CSRF-Token: <csrf dari login>`, Content-Type: application/json. Postman menyimpan cookie secara otomatis setelah login.

| No | Metode | Alamat relatif | Fungsi |
|---|---|---|---|
| 1 | POST | ?r=login | Login petugas |
| 2 | GET | ?r=session | Cek sesi |
| 3 | POST | ?r=logout | Keluar |
| 4 | GET | ?r=menus | Daftar/pencarian menu |
| 5 | POST | ?r=menus | Tambah menu aktif |
| 6 | PATCH | ?r=menus&id=1 | Ubah/nonaktifkan menu |
| 7 | GET | ?r=orders | Daftar dapur aktif, urut tanggal |
| 8 | POST | ?r=orders | Buat pesanan |
| 9 | PATCH | ?r=orders/status&id=1 | Ubah status |
| 10 | GET | ?r=history&nomor_hp=081234567890 | Cari riwayat pemesan |
| 11 | POST | ?r=ai/suggest | Minta saran AI terverifikasi |

## 1. POST ?r=login
Request: `{"username":"admin","password":"KateringDemo2026!"}`

200: `{"ok":true,"user":{"id":1,"nama":"Petugas Katering","username":"admin"},"csrf":"<token_sesi>"}`

401 pada akun/sandi salah: `{"ok":false,"code":"LOGIN_GAGAL","message":"Nama pengguna atau kata sandi salah."}`

## 2. GET ?r=session
Tidak ada request body.

200: `{"ok":true,"user":{"id":1,"nama":"Petugas Katering"},"csrf":"<token_sesi>"}`

401 bila tidak login.

## 3. POST ?r=logout
Request: `{}`

200: `{"ok":true,"message":"Berhasil keluar."}`

## 4. GET ?r=menus&aktif=1&kategori=Nasi%20Kotak
Parameter opsional `q`, `kategori`, `aktif=1` atau `aktif=0`. Tanpa filter, semua menu tampil.

200 (contoh satu data):
```json
{"ok":true,"menus":[{"id":1,"nama":"Nasi Kotak Ayam Bakar","kategori":"Nasi Kotak","harga":28000,"alergen":"kedelai","aktif":true}]}
```

## 5. POST ?r=menus
Request: `{"nama":"Nasi Kotak Contoh","kategori":"Nasi Kotak","harga":25000,"alergen":"telur"}`

201: `{"ok":true,"id":8,"message":"Menu berhasil ditambahkan."}`

422 bila kolom wajib kosong, kategori atau harga tidak valid.

## 6. PATCH ?r=menus&id=8
Request menonaktifkan: `{"aktif":false}`  
Request mengubah: `{"nama":"Nasi Kotak Contoh 2","harga":27000,"alergen":"telur,susu"}`

200: `{"ok":true,"message":"Menu dinonaktifkan. Riwayat pesanan tetap tersimpan."}`

404 jika menu tidak ada. Tidak ada endpoint hapus menu.

## 7. GET ?r=orders
Tanpa body. Default status baru/dimasak diurutkan tanggal acara ASC, ID ASC. `mode=all` mencakup status akhir.

200 saat belum ada: `{"ok":true,"orders":[]}`. Jika ada, struktur setiap item sama dengan order dari endpoint POST orders.

## 8. POST ?r=orders
Request:
```json
{
  "nama_pemesan":"Dewi (contoh)",
  "nomor_hp":"081234567890",
  "tanggal_acara":"2026-12-27",
  "alamat":"Jalan Contoh No. 1",
  "cerita":"Arisan 20 orang, alergi udang",
  "alergen_diminta":"udang",
  "pemeriksaan_alergen":true,
  "items":[{"menu_id":1,"porsi":20}]
}
```

201 (contoh):
```json
{
  "ok":true,"message":"Pesanan berhasil dicatat.",
  "order":{
    "id":1,"nama_pemesan":"Dewi (contoh)","nomor_hp":"081234567890",
    "tanggal_acara":"2026-12-27","alamat":"Jalan Contoh No. 1",
    "cerita":"Arisan 20 orang, alergi udang","alergen_diminta":"udang",
    "pemeriksaan_alergen":true,"status":"baru","petugas_id":1,
    "dibuat_pada":"2026-12-20 14:00:00","diubah_pada":"2026-12-20 14:00:00",
    "items":[{"id":1,"pesanan_id":1,"menu_id":1,"nama_menu":"Nasi Kotak Ayam Bakar","harga_saat_pesan":28000,"alergen_saat_pesan":"kedelai","porsi":20}],
    "total":560000,"total_porsi":20
  }
}
```

422 porsi/input salah atau konflik alergen; 409 bila menu nonaktif; 404 menu tidak ada. Pemeriksaan petugas harus true.

## 9. PATCH ?r=orders/status&id=1
Request: `{"status":"dimasak"}`  
200: `{"ok":true,"message":"Status pesanan diperbarui.","order":{...}}` (objek order lengkap sebagaimana endpoint 8).
409 bila perpindahan status tidak sah. Status dikirim/batal tidak ikut daftar dapur; data tetap tercatat.

## 10. GET ?r=history&nomor_hp=081234567890
Tanpa body. 200: `{"ok":true,"orders":[...]}`, seluruh pesanan untuk HP tersebut dalam format objek order lengkap (endpoint 8), termasuk dikirim/batal. Jika belum pernah pesan: `{"ok":true,"orders":[]}`.

## 11. POST ?r=ai/suggest
Request: `{"cerita":"Arisan untuk 20 orang, alergi udang","alergen_diminta":"udang"}`

200 (contoh respons format, tergantung hasil OmniRoute):
```json
{
  "ok":true,
  "suggestions":[{"id":1,"nama":"Nasi Kotak Ayam Bakar","kategori":"Nasi Kotak","harga":28000,"alergen":"kedelai","aktif":true}],
  "excluded_allergens":["udang"],
  "message":"Saran telah disaring. Petugas tetap wajib memeriksa informasi bahan dan alergi sebelum mencatat pesanan."
}
```

503 saat layanan lambat/gagal/key/model belum diisi/format tidak dapat diperiksa:
`{"ok":false,"code":"AI_GAGAL","message":"AI gagal atau terlalu lambat. Silakan pilih menu secara manual."}`

422 bila tidak ada kandidat sesuai; tidak ada pesanan yang otomatis disimpan. Server memfilter menu aktif/alergen sebelum panggilan AI, memverifikasi ID jawaban dan membaca kembali status menu sebelum menampilkan. Menu dengan data alergen kosong tidak dijadikan saran saat ada alergi yang disebut. Keluaran AI tidak dipakai sebagai SQL.

## Kontrak galat umum

| Status HTTP | Arti |
|---|---|
| 400 | JSON tidak valid |
| 401 | Login salah atau sesi berakhir |
| 403 | Token CSRF salah |
| 404 | Data atau endpoint tidak ada |
| 409 | Konflik status/menu nonaktif |
| 422 | Validasi gagal |
| 429 | Batas percobaan login |
| 500 | Gangguan server/database; pesan generik |
| 503 | AI tidak tersedia; pilih menu manual |

Format: `{"ok":false,"code":"VALIDASI","message":"Pesan untuk petugas."}`.
