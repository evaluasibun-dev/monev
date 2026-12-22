/* Pengaturan portal. Tidak boleh berisi token, PIN, atau ID Spreadsheet (repo ini publik). */
window.Monev = window.Monev || {};

Monev.config = {
  /* Alamat web app Apps Script deployment KEDUA (login akun Google; hanya akun di sheet PENGGUNA yang bisa masuk).
     Dipasang 15 Nov 2026. Kosong = tombol Halaman kerja tampil nonaktif. */
  MASUK_URL: "https://script.google.com/macros/s/AKfycbxa83oMFBm_EHu1h5xtmJGPbvtlXIKk_kBlmlRGSPTyHCFJ3ahdGZVr6BZTV2QMNSmq/exec",

  /* Satu Spreadsheet + satu proyek Apps Script per tahun anggaran (22 Des 2026): alamat halaman kerja per TA.
     Tahun yang tidak tercantum memakai MASUK_URL di atas (TA 2026). Kosong = tombol Halaman kerja nonaktif. */
  MASUK_URL_TA: {
    2027: "https://script.google.com/macros/s/AKfycbzvFgaeumGPHG7eeaHHhvLPy9kSbzYsyV9aynLTk0xyGEdDNSYTzFb2kjfLA_8HKyx1/exec"   /* deployment login proyek TA 2027 (22 Des 2026) */
  },

  /* API Sisbun per tahun anggaran (API tanpa pilihan tahun; tiap tahun alamatnya sendiri). Kosong/tidak ada = Jejak,
     status Sisbun di Beranda, dan Sandingan Sisbun menampilkan "Sisbun TA … belum tersedia". */
  SISBUN_API: {
    2026: "https://hilirisasibun.sisbun.com/api/realisasi-benih/summary-kawasan/data",
    2027: ""          /* diisi setelah API Sisbun 2027 tersedia */
  },

  /* Kunci localStorage untuk tahun pilihan pengguna. */
  KUNCI_TAHUN: "monev.ta",

  /* Data dianggap lama (titik oranye) bila lebih dari sekian hari. DESIGN.md §5.8 */
  BATAS_HARI_BASI: 2
};

/** Alamat halaman kerja: page = "unggah" | "laporan" | "admin" | "realisasi" | "" (dashboard kontrak). "" bila MASUK_URL kosong. */
Monev.urlMasuk = function (page) {
  var ta = Monev.tahun && Monev.tahun.aktif ? Monev.tahun.aktif() : null, peta = Monev.config.MASUK_URL_TA || {};
  var u = ta && Object.prototype.hasOwnProperty.call(peta, ta) ? peta[ta] : Monev.config.MASUK_URL;
  return u ? u + (page ? "?page=" + encodeURIComponent(page) : "") : "";
};

/** Alamat API Sisbun untuk tahun anggaran ta (bawaan: tahun aktif). "" bila belum tersedia. */
Monev.sisbunApi = function (ta) {
  ta = ta || (Monev.tahun && Monev.tahun.aktif ? Monev.tahun.aktif() : null);
  return String((Monev.config.SISBUN_API || {})[ta] || "");
};
