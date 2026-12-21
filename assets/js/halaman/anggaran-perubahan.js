/*
 * Anggaran › Penyebab perubahan (#anggaran-perubahan), 21 Des 2026.
 * Acuan: monev-gas/docs/mockup/AnggaranPerubahan.html (disetujui pemilik portal 21 Des 2026; data disusun Apps Script).
 * Data: data/<ta>/anggaran/perubahan/indeks.json + <YYYYMMDD-HHMM>.json, ditulis Perubahan.gs pukul 10.00 dan 22.00 WIB.
 * Tampilan laporan: assets/js/perubahan-tampil.js (dipakai juga halaman kerja ?page=perubahan).
 * Analisis manual = halaman kerja ?page=perubahan (perlu masuk).
 */
(function () {
  "use strict";
  var Monev = window.Monev = window.Monev || {};
  var T = window.PerubahanTampil;
  var STATE = { file: "", unit: "", hal: 0, cari: "", rHal: 0 };
  var PER_RIWAYAT = 10;
  var e = T.e;

  function muat(path, ta) { return Monev.data.muatTahun("anggaran/perubahan/" + path, ta); }

  function tombolManual() {
    var url = Monev.urlMasuk("perubahan");
    return url ? '<a class="tombol tombol-utama" href="' + e(url) + '" rel="noopener">Analisis sekarang</a>'
      : '<span class="tombol tombol-utama" role="link" aria-disabled="true" title="Halaman kerja belum tersedia">Analisis sekarang</span>';
  }

  function namaIndeks(x) {
    var n = T.namaLaporan({ jenis: x.jenis, waktu: x.waktu, label: x.label });
    return n + (x.tidak_berubah ? " · tidak ada data baru" : " · SP2D " + T.selM(x.sp2d));
  }

  function saringan(ix, L) {
    var b = L ? L.b : null;
    var unit = Object.keys(T.PENDEK).map(function (k) { return T.PENDEK[k]; });
    return '<div class="filter-bar"><label class="sr-only" for="pr-lap">Laporan</label><select id="pr-lap" data-pr-pilih="lap">' +
      ix.laporan.map(function (x) { return '<option value="' + e(x.file) + '"' + (x.file === STATE.file ? " selected" : "") + ">" + e(namaIndeks(x)) + "</option>"; }).join("") +
      '</select><label class="sr-only" for="pr-unit">Unit kerja</label><select id="pr-unit" data-pr-pilih="unit"><option value="">Semua unit kerja</option>' +
      unit.map(function (u) { return '<option' + (u === STATE.unit ? " selected" : "") + ">" + e(u) + "</option>"; }).join("") + "</select>" + tombolManual() +
      (b ? '<span class="sumber">MyIntress ' + e(T.tgl(L.a.unduh)) + " → " + e(T.tgl(b.unduh)) + " WIB · data kontrak " + e(T.tgl(b.kontrak)) + " · FA16 " + e(T.tgl(b.fa16)) + "</span>" : "") + "</div>";
  }

  function riwayat(ix) {
    var L = ix.laporan, nHal = Math.max(1, Math.ceil(L.length / PER_RIWAYAT));
    STATE.rHal = Math.min(Math.max(0, STATE.rHal), nHal - 1);
    var dari = STATE.rHal * PER_RIWAYAT;
    var baris = L.slice(dari, dari + PER_RIWAYAT).map(function (x) {
      var aktif = x.file === STATE.file;
      var nama = '<button type="button" class="tautan-sel" data-pr-buka="' + e(x.file) + '"' + (aktif ? ' aria-current="true"' : "") + ">" + e(T.namaLaporan(x)) + "</button>";
      if (x.tidak_berubah) return "<tr" + (aktif ? ' class="pr-pilih"' : "") + "><td>" + nama + "</td><td>" + e(T.tgl(x.b_unduh)) + '</td><td colspan="6" class="paragraf-kecil">Tidak ada data realisasi baru sejak laporan sebelumnya</td></tr>';
      var utama = x.luar && Math.abs(x.luar) >= Math.abs(x.adendum_baru + x.keluar) ? "Realisasi di luar kontrak" : x.adendum_baru || x.keluar ? "Perubahan kontrak (adendum, baru, keluar)" : x.bayar ? "Pembayaran kontrak" : "–";
      return "<tr" + (aktif ? ' class="pr-pilih"' : "") + "><td>" + nama + "</td><td>" + e(T.tgl(x.a_unduh)) + " → " + e(T.tgl(x.b_unduh)) + '</td><td class="angka">' + T.sel(x.sp2d) +
        '</td><td class="angka">' + T.sel(x.bayar) + '</td><td class="angka">' + T.sel(x.luar) + '</td><td class="angka">' + T.sel(x.adendum_baru + x.keluar) +
        '</td><td class="angka ' + T.kelas(x.sp2d_os) + '"><strong>' + T.sel(x.sp2d_os) + "</strong></td><td>" + e(utama) +
        (x.peringatan && x.peringatan.length ? ' <span class="chip chip-warn">Perlu dicek</span>' : "") + "</td></tr>";
    });
    return '<section class="seksi"><div class="seksi-kepala"><h2>Riwayat laporan</h2><button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-csv="riwayat">Unduh CSV</button></div>' +
      '<div class="wadah-tabel"><table class="tabel tabel-rapat"><thead><tr><th scope="col">Laporan</th><th scope="col">Data MyIntress</th><th scope="col" class="angka">Perubahan SP2D (Rp)</th>' +
      '<th scope="col" class="angka">Pembayaran kontrak (Rp)</th><th scope="col" class="angka">Di luar kontrak (Rp)</th><th scope="col" class="angka">Adendum, baru, keluar (Rp)</th>' +
      '<th scope="col" class="angka">Perubahan SP2D + OS (Rp)</th><th scope="col">Penyebab utama</th></tr></thead><tbody>' + baris.join("") + "</tbody></table></div>" +
      (nHal > 1 ? '<div class="pager-akun"><button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-rhal="-1"' + (STATE.rHal ? "" : " disabled") + ">‹ Sebelumnya</button>" +
        '<span aria-live="polite">Halaman ' + (STATE.rHal + 1) + " dari " + nHal + "</span>" +
        '<button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-rhal="1"' + (STATE.rHal < nHal - 1 ? "" : " disabled") + ">Berikutnya ›</button></div>" : "") +
      '<p class="catatan">Satu baris per laporan pukul 10.00 dan 22.00 WIB; klik nama laporan untuk membukanya. Angka untuk semua unit kerja.</p></section>';
  }

  function aturan() {
    return '<section class="seksi"><div class="seksi-kepala"><h2>Aturan penyusunan</h2></div><ol class="paragraf-kecil daftar-aturan">' +
      "<li>Laporan disusun pukul <strong>10.00 dan 22.00 WIB</strong>: posisi realisasi saat itu (SP2D dan OS per unit kerja = angka tab Realisasi anggaran) dibandingkan dengan posisi pada laporan sebelumnya.</li>" +
      "<li><strong>Pembayaran kontrak</strong> = kenaikan nilai pembayaran kontrak (data kontrak MyIntress dan manual HIBAH) di antara kedua posisi. Memindahkan OS ke SP2D; SP2D + OS tetap.</li>" +
      "<li><strong>Realisasi di luar kontrak</strong> = perubahan SP2D − pembayaran kontrak, per unit kerja. Rinciannya menurut RO dan akun dari FA16 bila FA16 sudah diunggah setelah realisasi.</li>" +
      "<li><strong>Adendum nilai</strong>, <strong>kontrak baru</strong>, dan <strong>kontrak keluar</strong> mengubah OS sehingga SP2D + OS ikut berubah. Kontrak dikeluarkan tidak dihitung di OS. <strong>Selisih tak terurai</strong> = perubahan OS yang tidak terjelaskan perubahan kontrak.</li>" +
      '<li>Bila data kontrak dan data realisasi berbeda jam lebih dari 1 jam, laporan diberi tanda <span class="chip chip-warn">Perlu dicek</span>: pembayaran bisa terhitung di SP2D dan OS sekaligus (kasus 18 Des 2026) atau belum terhitung di keduanya.</li>' +
      "<li>Analisis di luar jam laporan: tombol <strong>Analisis sekarang</strong> (halaman kerja, perlu masuk). Hasilnya tidak masuk riwayat ini.</li>" +
      "<li>Data hanya nomor kontrak, uraian, lokasi, nilai, dan status — sama dengan tab Kontrak; tanpa nama penyedia dan NRK.</li></ol></section>";
  }

  function isi(el, ta) {
    var ctx = { ix: null, L: null };
    el.innerHTML = Monev.data.tampil.memuat(4);
    muat("indeks.json", ta).then(function (ix) {
      if (!el.isConnected) return;
      if (!ix || !ix.laporan || !ix.laporan.length) throw { status: 404 };
      ctx.ix = ix;
      if (!ix.laporan.some(function (x) { return x.file === STATE.file; })) STATE.file = ix.laporan[0].file;
      bukaLaporan();
    }).catch(function (err) {
      if (!el.isConnected) return;
      el.innerHTML = err && err.status === 404
        ? Monev.data.tampil.kosong("Laporan penyebab perubahan belum terbit",
          "Laporan disusun otomatis pukul 10.00 dan 22.00 WIB, dimulai setelah titik awal tersimpan. Sementara itu, analisis bisa dijalankan dari halaman kerja.", null) + '<div style="margin-top:12px">' + tombolManual() + "</div>"
        : Monev.data.tampil.gagal("Laporan penyebab perubahan TA " + ta + " gagal dimuat", "");
    });

    function bukaLaporan() {
      ctx.L = null; gambar(true);
      muat(STATE.file, ta).then(function (L) { if (!el.isConnected) return; ctx.L = L; gambar(); })
        .catch(function () {
          if (!el.isConnected) return;
          var t = el.querySelector("[data-pr-badan]");
          if (t) t.innerHTML = Monev.data.tampil.gagal("Laporan " + STATE.file + " gagal dimuat", "");
        });
    }

    function gambar(memuat) {
      var aktif = document.activeElement, idFokus = aktif && el.contains(aktif) ? aktif.id : "";
      var posisi = aktif && aktif.selectionStart;
      el.innerHTML = '<div class="isi-menu">' + saringan(ctx.ix, ctx.L) + '<div data-pr-badan style="display:flex;flex-direction:column;gap:var(--space-4)">' +
        (memuat || !ctx.L ? Monev.data.tampil.memuat(4) : T.html(ctx.L, STATE)) + "</div>" + riwayat(ctx.ix) + aturan() + "</div>";
      var c = el.querySelector("[data-pr-cari]"); if (c) c.id = "pr-cari";
      if (idFokus && document.getElementById(idFokus)) { var f = document.getElementById(idFokus); f.focus(); if (posisi != null && f.setSelectionRange) try { f.setSelectionRange(posisi, posisi); } catch (x) { } }
    }

    var tunda;
    el.addEventListener("change", function (ev) {
      var k = ev.target.getAttribute("data-pr-pilih");
      if (k === "lap") { STATE.file = ev.target.value; STATE.hal = 0; STATE.cari = ""; bukaLaporan(); }
      else if (k === "unit") { STATE.unit = ev.target.value; STATE.hal = 0; gambar(); }
    });
    el.addEventListener("input", function (ev) {
      if (!ev.target.hasAttribute("data-pr-cari")) return;
      STATE.cari = ev.target.value; STATE.hal = 0;
      clearTimeout(tunda); tunda = setTimeout(gambar, 250);
    });
    el.addEventListener("click", function (ev) {
      var t = ev.target.closest("button");
      if (!t || !el.contains(t)) return;
      if (t.hasAttribute("data-pr-hal")) { var a = t.getAttribute("data-pr-hal"); STATE.hal += +a; gambar(); var b = el.querySelector('[data-pr-hal="' + a + '"]:not([disabled])') || el.querySelector("[data-pr-hal]:not([disabled])"); if (b) b.focus(); }
      else if (t.hasAttribute("data-pr-rhal")) { var r = t.getAttribute("data-pr-rhal"); STATE.rHal += +r; gambar(); var rb = el.querySelector('[data-pr-rhal="' + r + '"]:not([disabled])') || el.querySelector("[data-pr-rhal]:not([disabled])"); if (rb) rb.focus(); }
      else if (t.hasAttribute("data-pr-buka")) { STATE.file = t.getAttribute("data-pr-buka"); STATE.hal = 0; STATE.cari = ""; bukaLaporan(); var s = el.querySelector("#pr-lap"); if (s) { s.scrollIntoView({ block: "center" }); s.focus(); } }
      else if (t.hasAttribute("data-pr-csv")) {
        var j = t.getAttribute("data-pr-csv");
        if (j === "riwayat") {
          Monev.unduhCSV("perubahan-riwayat-" + ta + ".csv", ["Laporan", "Waktu", "MyIntress awal", "MyIntress akhir", "Perubahan SP2D (Rp)", "Pembayaran kontrak (Rp)", "Di luar kontrak (Rp)", "Adendum dan kontrak baru (Rp)", "Kontrak keluar (Rp)", "Perubahan SP2D + OS (Rp)", "Tidak ada data baru", "Perlu dicek"],
            ctx.ix.laporan.map(function (x) { return [T.namaLaporan(x), x.waktu, x.a_unduh, x.b_unduh, x.sp2d, x.bayar, x.luar, x.adendum_baru, x.keluar, x.sp2d_os, x.tidak_berubah ? "ya" : "", (x.peringatan || []).join(", ")]; }));
        } else if (ctx.L) { var c = T.csv(ctx.L, j, STATE); if (c) Monev.unduhCSV(c.nama, c.kepala, c.baris); }
      }
    });
  }

  Monev.anggaranPerubahan = { isi: isi };
})();
