<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light"><title>Dapur Pesanan — Sistem Katering</title>
<link rel="stylesheet" href="assets/style.css">
<script src="assets/app.js" defer></script>
</head>
<body>
<div id="loginScreen" class="login-screen">
  <div class="login-art"><div class="brand-icon">DP</div><div class="login-kicker">DAPUR PESANAN</div><h1>Kelola pesanan,<br>siapkan setiap acara.</h1><p>Catat pesanan, pantau pekerjaan dapur, dan temukan pilihan menu dalam satu tempat.</p><div class="art-lines" aria-hidden="true"><span></span><span></span><span></span></div></div>
  <div class="login-area"><div class="login-card"><div class="eyebrow">Akses petugas</div><h2>Selamat datang!</h2><p class="muted">Masuk ke sistem katering.</p>
    <form id="loginForm"><label>Nama pengguna<input id="username" name="username" autocomplete="username" required placeholder="Masukkan nama pengguna"></label><label>Kata sandi<input id="password" name="password" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi"></label><p id="loginError" class="error-text" role="alert" hidden></p><button class="btn primary full" type="submit">Masuk</button></form>
  </div><p class="login-foot">Sistem internal katering · UAS API PMI 1326</p></div>
</div>
<div id="appScreen" class="app" hidden>
  <aside class="sidebar"><div class="brand"><div class="brand-icon">DP</div><div><strong>Dapur Pesanan</strong><span>Pengelolaan katering</span></div></div>
    <nav aria-label="Menu utama">
      <button class="nav-item active" data-page="dashboard"><span class="nav-symbol" aria-hidden="true">▦</span> Daftar dapur</button>
      <button class="nav-item" data-page="order"><span class="nav-symbol" aria-hidden="true">＋</span> Pesanan baru</button>
      <button class="nav-item" data-page="menu"><span class="nav-symbol" aria-hidden="true">≡</span> Daftar menu</button>
      <button class="nav-item" data-page="history"><span class="nav-symbol" aria-hidden="true">◷</span> Riwayat pemesan</button>
    </nav>
    <div class="sidebar-bottom"><div class="avatar" aria-hidden="true">P</div><div><strong id="staffName">Petugas</strong><span>Petugas katering</span></div><button id="logout" class="logout" title="Keluar">Keluar</button></div>
  </aside>
  <main class="main"><header class="topbar"><div><div class="eyebrow" id="todayLabel">KATERING</div><h1 id="pageTitle">Daftar dapur</h1></div><button id="quickOrder" class="btn primary">＋ Pesanan baru</button></header>
    <div id="notice" class="notice" role="status" hidden></div>
    <section id="page-dashboard" class="page">
      <div class="stats"><div class="stat"><div class="stat-label">Pesanan aktif</div><div id="statActive" class="stat-value">—</div><small>Belum dikirim atau batal</small></div><div class="stat"><div class="stat-label">Pesanan baru</div><div id="statNew" class="stat-value">—</div><small>Menunggu diproses</small></div><div class="stat"><div class="stat-label">Sedang dimasak</div><div id="statCooking" class="stat-value">—</div><small>Dalam pengerjaan</small></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Daftar kerja dapur</h2><p class="muted">Diurutkan berdasarkan tanggal acara terdekat.</p></div><button id="refreshOrders" class="btn outline">Muat ulang</button></div><div id="ordersList"><div class="empty">Memuat pesanan...</div></div></div>
    </section>
    <section id="page-order" class="page" hidden>
      <form id="orderForm">
        <div class="order-layout"><div class="stack">
          <div class="panel"><div class="panel-head"><h2>Informasi pemesan</h2></div>
          <div class="form-grid"><label>Nama pemesan<input name="nama_pemesan" required maxlength="120" placeholder="Nama lengkap"></label><label>Nomor HP<input name="nomor_hp" required type="tel" maxlength="30" placeholder="08xxxxxxxxxx"></label><label>Tanggal acara<input name="tanggal_acara" type="date" required></label><label class="span-2">Alamat pengiriman<textarea name="alamat" required maxlength="350" rows="2" placeholder="Alamat lengkap dan patokan"></textarea></label></div></div>
          <div class="panel"><div class="panel-head"><div><h2>Pilihan menu</h2><p class="muted">Tambahkan hanya menu aktif, lalu atur porsi.</p></div></div>
          <div class="add-line"><label class="grow">Menu aktif<select id="menuChoice"><option value="">Pilih menu</option></select></label><button id="addMenu" type="button" class="btn outline">Tambah</button></div>
          <div id="selectedItems" class="selected-items"><div class="empty small">Belum ada menu dipilih.</div></div>
          <div class="total-line"><span>Total porsi</span><strong id="totalPorsi">0</strong></div><div class="total-line grand"><span>Perkiraan total</span><strong id="totalPrice">Rp0</strong></div>
          </div>
        </div>
        <div class="stack">
          <div class="panel ai-panel"><div class="panel-head"><div><div class="ai-label">ASISTEN MENU</div><h2>Saran menu dengan AI</h2></div><span class="sparkle" aria-hidden="true">✧</span></div>
          <label>Cerita acara<textarea id="story" name="cerita" maxlength="1000" rows="4" placeholder="Contoh: Arisan untuk 20 orang, ada alergi udang."></textarea></label>
          <label>Alergen yang dihindari<input id="allergens" name="alergen_diminta" maxlength="500" placeholder="udang, kacang, susu"></label>
          <small class="muted">Pisahkan dengan koma. Jika tidak ada alergi yang disebut, boleh kosong. Pastikan informasi bahan dikonfirmasi.</small>
          <button id="aiButton" class="btn primary full" type="button">Minta saran AI</button>
          <div id="aiResult" class="ai-result" aria-live="polite"><p class="muted">Saran hanya membantu pemilihan. Kamu tetap dapat memilih menu secara manual.</p></div></div>
          <div class="panel safety-panel"><h2>Pemeriksaan akhir</h2><label class="check-line"><input id="checkAllergies" type="checkbox" required><span>Saya sudah memeriksa data alergen menu dan informasi dari pemesan.</span></label><p class="muted">Filter sistem bukan jaminan bebas alergi; periksa bahan dan kemungkinan kontak silang.</p><p id="orderError" class="error-text" hidden role="alert"></p><button id="saveOrder" class="btn primary full" type="submit">Simpan pesanan</button></div>
        </div></div>
      </form>
    </section>
    <section id="page-menu" class="page" hidden><div class="panel"><div class="panel-head"><div><h2>Daftar menu</h2><p class="muted">Menu nonaktif tidak bisa dipilih lagi, tetapi tetap ada di riwayat.</p></div><button id="newMenu" class="btn primary">＋ Tambah menu</button></div>
      <div class="filter-line"><label class="grow">Cari nama<input id="menuSearch" placeholder="Cari menu..."></label><label>Kategori<select id="categoryFilter"><option value="">Semua kategori</option><option>Nasi Kotak</option><option>Prasmanan</option><option>Kue</option></select></label><label>Status<select id="activeFilter"><option value="">Semua status</option><option value="1">Aktif</option><option value="0">Nonaktif</option></select></label></div>
      <div class="table-scroll"><table><thead><tr><th>Nama menu</th><th>Kategori</th><th>Harga / porsi</th><th>Alergen terdata</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="menuTable"><tr><td colspan="6">Memuat menu...</td></tr></tbody></table></div>
    </div></section>
    <section id="page-history" class="page" hidden><div class="panel"><div class="panel-head"><div><h2>Riwayat pemesan</h2><p class="muted">Lihat pesanan sebelumnya, termasuk pesanan dikirim dan batal.</p></div></div><form id="historyForm" class="filter-line"><label class="grow">Nomor HP<input name="nomor_hp" type="tel" required maxlength="30" placeholder="08xxxxxxxxxx"></label><button class="btn primary" type="submit">Cari riwayat</button></form><div id="historyResult"><div class="empty">Masukkan nomor HP pemesan untuk mencari riwayat.</div></div></div></section>
  </main>
</div>
<dialog id="menuDialog"><form id="menuForm"><div class="panel-head"><h2 id="menuDialogTitle">Tambah menu</h2><button type="button" id="closeDialog" class="icon-btn" aria-label="Tutup">×</button></div><input name="id" type="hidden"><label>Nama menu<input name="nama" required maxlength="120"></label><label>Kategori<select name="kategori" required><option>Nasi Kotak</option><option>Prasmanan</option><option>Kue</option></select></label><label>Harga per porsi (Rp)<input name="harga" type="number" required min="1" max="100000000"></label><label>Alergen terdata<input name="alergen" maxlength="500" placeholder="kacang, udang, telur, susu"></label><small class="muted">Masukkan bahan alergen yang diketahui, dipisahkan dengan koma. Periksa data bahan sebelum menyimpan.</small><p id="menuError" class="error-text" role="alert" hidden></p><div class="dialog-actions"><button type="button" id="cancelDialog" class="btn outline">Batal</button><button type="submit" class="btn primary">Simpan menu</button></div></form></dialog>
</body>
</html>
