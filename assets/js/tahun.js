/* Tahun anggaran: data/tahun.json + pilihan pengguna di localStorage. */
(function () {
  "use strict";

  var daftar = null;   // isi tahun.json
  var aktif = null;    // angka tahun
  var pendengar = [];

  function bacaSimpanan() {
    try { return parseInt(localStorage.getItem(Monev.config.KUNCI_TAHUN), 10) || null; }
    catch (e) { return null; }
  }

  function simpan(ta) {
    try { localStorage.setItem(Monev.config.KUNCI_TAHUN, String(ta)); } catch (e) { /* mode privat: abaikan */ }
  }

  /** Tanggal hari ini menurut WIB (yyyy-mm-dd). */
  function hariIni() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); }

  /* Pembukaan tahun terjadwal (22 Des 2026, TA 2027 dibuka 1 Jan 2027): tahun berisi "mulai" diperlakukan "belum_dimulai"
     sebelum tanggal itu (keterangan diganti "keterangan_sebelum" bila ada); "ganti_bawaan" {ta, mulai} mengganti tahun
     bawaan mulai tanggal itu. Dengan begitu tahun.json cukup diterbitkan sekali, tanpa commit pada hari libur. */
  function terapkanJadwal(j) {
    var h = hariIni();
    (j.tahun || []).forEach(function (t) {
      if (t.mulai && h < t.mulai) {
        t.status = "belum_dimulai";
        if (t.keterangan_sebelum != null) t.keterangan = t.keterangan_sebelum;
      }
    });
    if (j.ganti_bawaan && j.ganti_bawaan.mulai && h >= j.ganti_bawaan.mulai) j.bawaan = j.ganti_bawaan.ta;
    return j;
  }

  function cari(ta) {
    if (!daftar) return null;
    for (var i = 0; i < daftar.tahun.length; i++) if (daftar.tahun[i].ta === ta) return daftar.tahun[i];
    return null;
  }

  function perbaruiTombol() {
    var label = document.getElementById("label-tahun");
    var tombol = document.getElementById("tombol-tahun");
    if (!label) return;
    label.textContent = aktif ? "Setditjenbun · TA " + aktif : "Setditjenbun · TA –";
    if (tombol) tombol.setAttribute("aria-label", "Tahun anggaran " + (aktif || "belum terbaca") + ", ganti tahun");
  }

  Monev.tahun = {
    /** Memuat tahun.json sekali. Mengembalikan Promise. */
    siapkan: function () {
      return Monev.data.muatJSON("data/tahun.json").then(function (j) {
        daftar = terapkanJadwal(j);
        var pilihan = bacaSimpanan();
        aktif = cari(pilihan) ? pilihan : j.bawaan;
        perbaruiTombol();
        return j;
      });
    },
    aktif: function () { return aktif; },
    info: function (ta) { return cari(ta || aktif); },
    daftar: function () { return daftar ? daftar.tahun.slice() : []; },
    bawaan: function () { return daftar ? daftar.bawaan : null; },
    /** Tahun yang belum dibuka: belum ada data, halaman menampilkan keadaan "Tahun belum dibuka". */
    belumDibuka: function (ta) {
      var t = cari(ta || aktif);
      return !t || t.status === "belum_dimulai";
    },
    /** Tahun berjalan: satu-satunya tahun yang memakai Sisbun (API Sisbun tidak punya pilihan tahun). */
    berjalan: function (ta) {
      var t = cari(ta || aktif);
      return !!t && t.status === "berjalan";
    },
    /** Tahun berjalan yang punya API Sisbun (config.js SISBUN_API): Jejak, status Sisbun Beranda, Sandingan Sisbun. */
    adaSisbun: function (ta) {
      ta = ta || aktif;
      return Monev.tahun.berjalan(ta) && !!Monev.sisbunApi(ta);
    },
    /** Tahun ditutup: data tetap dibuka sebagai arsip angka akhir tahun. */
    ditutup: function (ta) {
      var t = cari(ta || aktif);
      return !!t && t.status === "ditutup";
    },
    pilih: function (ta) {
      if (!cari(ta) || ta === aktif) return;
      aktif = ta;
      simpan(ta);
      perbaruiTombol();
      pendengar.forEach(function (fn) { fn(ta); });
    },
    saatBerubah: function (fn) { pendengar.push(fn); }
  };
})();
