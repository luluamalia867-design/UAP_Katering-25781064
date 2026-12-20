CREATE DATABASE IF NOT EXISTS db_katering CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_katering;

CREATE TABLE IF NOT EXISTS petugas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  nama VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS menu (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  kategori ENUM('Nasi Kotak','Prasmanan','Kue') NOT NULL,
  harga INT UNSIGNED NOT NULL,
  alergen VARCHAR(500) NOT NULL DEFAULT '',
  aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_menu_aktif (aktif, kategori)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pesanan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama_pemesan VARCHAR(120) NOT NULL,
  nomor_hp VARCHAR(20) NOT NULL,
  tanggal_acara DATE NOT NULL,
  alamat VARCHAR(350) NOT NULL,
  cerita VARCHAR(1000) NOT NULL DEFAULT '',
  alergen_diminta VARCHAR(500) NOT NULL DEFAULT '',
  pemeriksaan_alergen TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('baru','dimasak','dikirim','batal') NOT NULL DEFAULT 'baru',
  petugas_id INT UNSIGNED NOT NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pesanan_petugas FOREIGN KEY (petugas_id) REFERENCES petugas(id),
  INDEX idx_dapur (status,tanggal_acara,id),
  INDEX idx_riwayat (nomor_hp,tanggal_acara)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detail_pesanan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pesanan_id INT UNSIGNED NOT NULL,
  menu_id INT UNSIGNED NOT NULL,
  nama_menu VARCHAR(120) NOT NULL,
  harga_saat_pesan INT UNSIGNED NOT NULL,
  alergen_saat_pesan VARCHAR(500) NOT NULL DEFAULT '',
  porsi INT UNSIGNED NOT NULL,
  CONSTRAINT fk_detail_pesanan FOREIGN KEY (pesanan_id) REFERENCES pesanan(id) ON DELETE RESTRICT,
  CONSTRAINT fk_detail_menu FOREIGN KEY (menu_id) REFERENCES menu(id) ON DELETE RESTRICT,
  UNIQUE KEY uq_detail_menu (pesanan_id,menu_id)
) ENGINE=InnoDB;

-- Akun demo lokal: admin / KateringDemo2026!
-- Hash bcrypt, bukan kata sandi dalam bentuk asli.
INSERT IGNORE INTO petugas (id,username,nama,password_hash)
VALUES (1,'admin','Petugas Katering','$2y$12$XTz3vVUr4Gx3t0crQq0TbOm5MlRLs4lLY.wBJ9wriZMtu8e4Dx3Vu');

-- Contoh data untuk demonstrasi, bukan informasi alergi resep nyata.
INSERT IGNORE INTO menu (id,nama,kategori,harga,alergen,aktif) VALUES
(1,'Nasi Kotak Ayam Bakar','Nasi Kotak',28000,'kedelai',1),
(2,'Nasi Kotak Udang Balado','Nasi Kotak',35000,'udang',1),
(3,'Paket Prasmanan Rendang','Prasmanan',50000,'susu',1),
(4,'Kue Brownies','Kue',15000,'telur,susu,gandum',1),
(5,'Kue Kacang','Kue',10000,'kacang,telur',1),
(6,'Nasi Kotak Ayam Suwir','Nasi Kotak',25000,'telur',0),
(7,'Paket Prasmanan Ayam Kecap','Prasmanan',42000,'kedelai,gandum',1);
