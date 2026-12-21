/*
 * Tampilan laporan "Penyebab perubahan realisasi" (21 Des 2026). Satu sumber untuk portal (#anggaran-perubahan)
 * dan halaman kerja Apps Script ?page=perubahan (salinan PERSIS di monev-gas/gas/PerubahanTampil.html — ubah di sini lalu salin).
 * Acuan: monev-gas/docs/mockup/AnggaranPerubahan.html, DESIGN.md §4.2, §6.
 * Data: isi laporan dari PerubahanInti_().bandingkan (monev-gas/gas/PerubahanInti.gs). Tanpa pustaka; ES5.
 *
 * PerubahanTampil.html(L, S)  → HTML badan laporan. S = keadaan tampilan {unit, hal, cari} (diubah pemanggil).
 * PerubahanTampil.csv(L, jenis, S) → {nama, kepala, baris} untuk Unduh CSV.
 * Tombol di HTML: data-pr-csv="<jenis>", data-pr-hal="-1|1"; isian: data-pr-cari, data-pr-unit (pemanggil memasang).
 */
(function (root) {
  "use strict";
  var PER_HAL = 20;
  var BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var PENDEK = {
    "Sekretariat Direktorat Jenderal Perkebunan": "Sekretariat", "Direktorat Tanaman Kelapa Sawit dan Aneka Palma": "Dit. Sawit dan Aneka Palma",
    "Direktorat Pelindungan Perkebunan": "Dit. Pelindungan", "Direktorat Tanaman Semusim dan Tahunan": "Dit. Semusim dan Tahunan",
    "Direktorat Hilirisasi Hasil Perkebunan": "Dit. Hilirisasi", "Direktorat Perbenihan Perkebunan": "Dit. Perbenihan",
    "Balai Besar Perbenihan dan Pelindungan Tanaman Perkebunan (BBP2TP) Medan": "BBPPTP Medan",
    "Balai Besar Perbenihan dan Pelindungan Tanaman Perkebunan (BBP2TP) Surabaya": "BBPPTP Surabaya",
    "Balai Besar Perbenihan dan Pelindungan Tanaman Perkebunan (BBP2TP) Ambon": "BBPPTP Ambon",
    "Balai Pelindungan Tanaman Perkebunan (BPTP) Pontianak": "BPTP Pontianak"
  };
  var PUSAT = { "1777": "Dit. Sawit dan Aneka Palma", "1779": "Dit. Pelindungan", "1780": "Sekretariat", "5888": "Dit. Semusim dan Tahunan", "5889": "Dit. Hilirisasi", "5890": "Dit. Perbenihan" };
  var BALAI = { "567338": "BBPPTP Surabaya", "567408": "BBPPTP Medan", "567521": "BPTP Pontianak", "567717": "BBPPTP Ambon" };
  var SATKER = { "238830": "Pusat", "567338": "Surabaya", "567408": "Medan", "567521": "Pontianak", "567717": "Ambon" };
  var AKUN = { "526312": "bantuan pemerintah tanpa kontrak (bantuan lainnya)", "526115": "barang diserahkan ke masyarakat (kontrak benih/pupuk)",
    "521822": "barang persediaan (kontrak produksi benih)", "524111": "perjalanan dinas biasa", "524113": "perjalanan dinas dalam kota" };

  function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ribu(n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function rp(n) { return (n < 0 ? "−" : "") + ribu(n); }
  function sel(n) { n = Math.round(n || 0); return n > 0 ? "+" + ribu(n) : n < 0 ? "−" + ribu(n) : "0"; }
  function M(n) {
    var a = Math.abs(n), t = a >= 1e9 || a === 0 ? (a / 1e9).toFixed(1) + " M" : (a / 1e6).toFixed(1) + " Jt";
    return "Rp " + t.replace(".", ",").replace(/^(\d+)/, function (x) { return x.replace(/\B(?=(\d{3})+(?!\d))/g, "."); });
  }
  function selM(n) { return (n > 0 ? "+" : n < 0 ? "−" : "") + M(n); }
  function pct(a, b) { return b ? (a / b * 100).toFixed(1).replace(".", ",") + "%" : "–"; }
  function kelas(n) { return n > 0 ? "teks-ok" : n < 0 ? "teks-bad" : ""; }
  function urai(s) { var m = String(s || "").match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? { y: +m[1], m: +m[2], d: +m[3], j: m[4] ? m[4] + "." + m[5] : "" } : null; }
  function tgl(s, tahun) { var x = urai(s); return x ? x.d + " " + BULAN[x.m - 1] + (tahun ? " " + x.y : "") + (x.j ? (tahun ? ", " : " ") + x.j + (tahun ? " WIB" : "") : "") : "–"; }
  function pendek(n) { return PENDEK[n] || n || "Tanpa unit kerja"; }
  function unitDari(satker, keg) { return satker === "238830" ? PUSAT[keg] || "Pusat lainnya" : BALAI[satker] || satker; }
  function lok(k) {
    var kab = k.kab && k.kab !== "-" ? k.kab : "";
    return [kab, k.provinsi].filter(Boolean).map(function (x) { return String(x).replace(/\b([A-Z])([A-Z]+)\b/g, function (m, a, b) { return a + b.toLowerCase(); }); }).join(", ");
  }
  function namaLaporan(L) {
    if (L.jenis === "manual") return "Analisis manual " + tgl(L.waktu);
    var x = urai(L.waktu); return x ? x.d + " " + BULAN[x.m - 1] + " " + (L.label || "") : "Laporan";
  }
  function namaTitik(w, label, jenis) { var x = urai(w); return x ? x.d + " " + BULAN[x.m - 1] + " " + (jenis === "awal" ? "titik awal" : jenis === "manual" ? "manual" : label || "") + (x.j ? " (" + x.j + ")" : "") : "–"; }

  /* ---------- saringan unit kerja ---------- */
  function cocokUnit(S, nama) { return !S || !S.unit || pendek(nama) === S.unit; }
  function saring(L, S) {
    var K = L.kontrak || {}, F = L.fa16 || {};
    var f = function (x) { return cocokUnit(S, x.unit); };
    var fs = function (r) { return !S || !S.unit || unitDari(r.satker, r.keg || String(r.kro || "").slice(0, 4)) === S.unit; };
    return {
      unit: (L.unit || []).filter(function (u) { return cocokUnit(S, u.nama); }),
      bayar: (K.bayar || []).filter(f), adendum: (K.adendum || []).filter(f), baru: (K.baru || []).filter(f), keluar: (K.keluar || []).filter(f),
      waktu: (K.waktu || []).filter(f), terlambat: (K.terlambat || []).filter(f),
      ro: (F.ro || []).filter(fs), akun: (F.akun || []).filter(fs), bantuan: (F.bantuan || []).filter(fs)
    };
  }
  function jumlahUnit(U) {
    var t = { pagu: 0, d_sp2d: 0, bayar: 0, luar: 0, adendum: 0, baru: 0, keluar: 0, d_os: 0, sp2d1: 0, os1: 0, sp2d0: 0, os0: 0 };
    U.forEach(function (u) { Object.keys(t).forEach(function (k) { t[k] += +u[k] || 0; }); });
    return t;
  }

  /* ---------- potongan HTML ---------- */
  function seksi(judul, isi, csv, kelasTambah) {
    return '<section class="seksi' + (kelasTambah ? " " + kelasTambah : "") + '"><div class="seksi-kepala"><h2>' + judul + "</h2>" +
      (csv ? '<button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-csv="' + csv + '">Unduh CSV</button>' : "") + "</div>" + isi + "</section>";
  }
  function tabel(kepala, baris, isi) {
    return '<div class="wadah-tabel' + (isi ? " tabel-isi" : "") + '"><table class="tabel tabel-rapat"><thead><tr>' +
      kepala.map(function (k) { return '<th scope="col"' + (k[1] ? ' class="angka"' : "") + ">" + k[0] + "</th>"; }).join("") + "</tr></thead><tbody>" + baris.join("") + "</tbody></table></div>";
  }
  function kartu(label, nilai, ket, kls) {
    return '<div class="kartu-angka"><span class="kartu-label">' + label + '</span><span class="kartu-nilai ' + (kls || "") + '">' + nilai + '</span><span class="kartu-ket">' + ket + "</span></div>";
  }
  function chip(k, t) { return '<span class="chip ' + k + '">' + t + "</span>"; }
  function status(s) {
    s = String(s || "");
    if (/SELESAI TEPAT|LUNAS/i.test(s)) return chip("chip-ok", "Selesai, lunas");
    if (/TERLAMBAT/i.test(s)) return chip("chip-warn", "Terlambat");
    return chip("chip-neutral", e(s.charAt(0) + s.slice(1).toLowerCase() || "–"));
  }

  /* ---------- kesimpulan (aturan tetap dari angka laporan) ---------- */
  function kesimpulan(L, X, t) {
    var a = L.a, b = L.b, out = [];
    var dRos = t.d_sp2d + t.d_os;
    if (S_unit(X)) {
      out.push([dRos >= 0 ? "chip-ok" : "chip-bad", dRos >= 0 ? "Naik" : "Turun", "SP2D " + (t.d_sp2d >= 0 ? "naik " : "turun ") + M(t.d_sp2d) + " menjadi " + pct(t.sp2d1, t.pagu) +
        "; SP2D + OS " + (dRos >= 0 ? "naik " : "turun ") + M(dRos) + " menjadi " + pct(t.sp2d1 + t.os1, t.pagu) + "."]);
    } else {
      out.push([dRos >= 0 ? "chip-ok" : "chip-bad", dRos >= 0 ? "Naik" : "Turun", "SP2D " + (t.d_sp2d >= 0 ? "naik " : "turun ") + M(t.d_sp2d) + " menjadi " + pct(b.sp2d, b.pagu) +
        "; SP2D + OS " + (dRos >= 0 ? "naik " : "turun ") + M(dRos) + " menjadi " + pct(b.sp2d + b.os, b.pagu) + "."]);
    }
    if (X.bayar.length) {
      var grup = {}, urut = [];
      X.bayar.forEach(function (k) {
        var key = k.unit + "|" + k.kro + "|" + k.komoditas, g = grup[key];
        if (!g) { g = grup[key] = { unit: k.unit, kom: k.komoditas, n: 0, s: 0, l: [] }; urut.push(g); }
        g.n++; g.s += k.d; var tt = k.kab && k.kab !== "-" ? k.kab : k.provinsi; if (tt && g.l.indexOf(tt) < 0) g.l.push(tt);
      });
      urut.sort(function (x, y) { return y.s - x.s; });
      var g1 = urut[0];
      out.push(["chip-info", "Info", M(t.bayar) + (t.d_sp2d > 0 ? " (" + pct(t.bayar, t.d_sp2d) + " kenaikan SP2D)" : "") + " adalah pembayaran " + X.bayar.length + " kontrak; terbesar " +
        g1.n + " kontrak " + (g1.kom || "") + " " + pendek(g1.unit) + (g1.l.length ? " di " + g1.l.slice(0, 4).join(", ") + (g1.l.length > 4 ? " dan " + (g1.l.length - 4) + " lokasi lain" : "") : "") + " (" + M(g1.s) + ")."]);
    }
    if (Math.abs(t.luar) >= 1e6) {
      var bt = X.bantuan.filter(function (x) { return x.akun === "526312" && x.d > 0; });
      var s526 = bt.reduce(function (s, x) { return s + x.d; }, 0);
      var akunL = X.akun.filter(function (x) { return x.akun !== "521822" && x.akun !== "526115" && x.d; });
      var teks = (t.luar >= 0 ? "" : "Pengurangan ") + M(t.luar) + " realisasi di luar kontrak";
      if (s526 >= 1e6) teks += "; " + M(s526) + " di antaranya akun 526312 bantuan pemerintah: " + bt.slice(0, 4).map(function (x) { return String(x.nama).replace(/^Kawasan /, "") + " " + M(x.d); }).join(", ");
      else if (akunL.length) teks += "; terbesar akun " + akunL[0].akun + " " + (AKUN[akunL[0].akun] || akunL[0].nama || "") + " " + M(akunL[0].d);
      else if (L.fa16 && L.fa16.sama) teks += "; rincian akun menunggu FA16 baru";
      out.push(["chip-info", "Info", teks + "."]);
    }
    if (X.ro.length) out.push(["chip-info", "Info", "RO terbesar: " + X.ro.slice(0, 3).map(function (r) { return r.kro + "." + r.ro + " " + r.nama + " " + selM(r.d); }).join(", ") + "."]);
    var lain = [X.adendum.length ? X.adendum.length + " adendum nilai (" + selM(t.adendum) + ")" : "tidak ada adendum nilai",
      X.baru.length ? X.baru.length + " kontrak baru (+" + M(t.baru) + " OS)" : "tidak ada kontrak baru",
      X.keluar.length ? X.keluar.length + " kontrak keluar atau dibatalkan (" + selM(t.keluar) + " OS)" : "tidak ada pembatalan kontrak"].join(", ");
    out.push([X.adendum.length || X.keluar.length ? "chip-warn" : "chip-ok", X.adendum.length || X.keluar.length ? "Perlu dicek" : "Info", lain.charAt(0).toUpperCase() + lain.slice(1) + "."]);
    if (X.terlambat.length || X.waktu.length) out.push(["chip-warn", "Perlu dicek", [X.terlambat.length ? X.terlambat.length + " kontrak menjadi terlambat" : "", X.waktu.length ? X.waktu.length + " kontrak berubah tanggal selesai (adendum waktu)" : ""].filter(Boolean).join("; ") + "."]);
    (L.peringatan || []).forEach(function (p) { if (p.jenis === "kontrak_lama" || p.jenis === "realisasi_lama") out.push(["chip-bad", "Perlu dicek", e(p.teks)]); });
    return out;
  }
  function S_unit(X) { return X._unit; }

  /* ---------- badan laporan ---------- */
  function html(L, S) {
    S = S || {};
    if (!L) return "";
    var X = saring(L, S); X._unit = !!S.unit;
    var t = jumlahUnit(X.unit), a = L.a, b = L.b;
    if (!S.unit) { t.bayar = L.total.bayar; t.adendum = L.total.adendum; t.baru = L.total.baru; t.keluar = L.total.keluar; }
    var tak = S.unit ? 0 : L.total.tak_terurai;
    var h = '<h2 class="subjudul" style="margin:4px 0 0">' + e(namaLaporan(L)) + " — data " + e(tgl(a.unduh, true)) + " → " + e(tgl(b.unduh, true)) + (S.unit ? " · " + e(S.unit) : "") + "</h2>";

    if (L.tidak_berubah) {
      return h + '<div class="banner" role="status">Tidak ada data realisasi baru sejak ' + e(namaTitik(L.dari.waktu, L.dari.label, L.dari.jenis)) +
        ". Posisi tetap: SP2D " + M(b.sp2d) + " (" + pct(b.sp2d, b.pagu) + "), SP2D + OS " + M(b.sp2d + b.os) + " (" + pct(b.sp2d + b.os, b.pagu) + "). Data MyIntress " + e(tgl(b.unduh, true)) +
        ", kontrak " + e(tgl(b.kontrak, true)) + ", FA16 " + e(tgl(b.fa16, true)) + ".</div>";
    }
    var dRos = t.d_sp2d + t.d_os, pagu = S.unit ? t.pagu : b.pagu;
    var sp0 = S.unit ? t.sp2d0 : a.sp2d, sp1 = S.unit ? t.sp2d1 : b.sp2d, os0 = S.unit ? t.os0 : a.os, os1 = S.unit ? t.os1 : b.os;
    var top526 = X.bantuan.filter(function (x) { return x.akun === "526312"; }).reduce(function (s, x) { return s + x.d; }, 0);
    h += (L.peringatan || []).filter(function (p) { return p.jenis !== "os_tak_terurai" || !S.unit; }).map(function (p) {
      return '<div class="banner" role="status"><strong>Perlu dicek.</strong> ' + e(p.jenis === "os_tak_terurai" ? "Perubahan OS " + sel(p.nilai) + " tidak terurai dari perubahan kontrak (kemungkinan kontrak manual HIBAH atau kontrak yang tidak tampil di portal)." : p.teks) + "</div>";
    }).join("");
    h += '<div class="grid-kartu grid-kartu-empat">' +
      kartu("Perubahan SP2D", selM(t.d_sp2d), pct(sp0, pagu) + " → " + pct(sp1, pagu) + " dari pagu " + M(pagu), kelas(t.d_sp2d)) +
      kartu("Perubahan SP2D + OS", selM(dRos), pct(sp0 + os0, pagu) + " → " + pct(sp1 + os1, pagu) + " · OS " + selM(t.d_os), kelas(dRos)) +
      kartu("Pembayaran kontrak", M(t.bayar), X.bayar.length + " kontrak · OS pindah ke SP2D, SP2D + OS tetap") +
      kartu("Realisasi di luar kontrak", selM(t.luar), top526 > 0 ? "Termasuk akun 526312 bantuan pemerintah " + M(top526) : L.fa16 && L.fa16.sama ? "Rincian akun menunggu FA16 baru" : "SP2D tanpa kontrak di MyIntress", kelas(t.luar)) + "</div>";

    // uraian + kesimpulan
    var baris = [
      ["Pembayaran kontrak", X.bayar.length + " kontrak dibayar; nilai pindah dari OS ke SP2D", t.bayar, -t.bayar, 0],
      ["Realisasi di luar kontrak", "SP2D tanpa kontrak di MyIntress (bantuan uang, perjalanan dinas, honor, dll.)", t.luar, 0, t.luar],
      ["Adendum nilai kontrak", X.adendum.length ? X.adendum.length + " kontrak" : "tidak ada", 0, t.adendum, t.adendum],
      ["Kontrak baru", X.baru.length ? X.baru.length + " kontrak" : "tidak ada", 0, t.baru, t.baru],
      ["Kontrak keluar / dibatalkan", X.keluar.length ? X.keluar.length + " kontrak" : "tidak ada", 0, t.keluar, t.keluar]];
    if (!S.unit) baris.push(["Selisih tak terurai", "OS yang tidak terurai dari perubahan kontrak di portal", 0, tak, tak]);
    var bU = baris.map(function (r) {
      return "<tr><td><strong>" + r[0] + '</strong><br><span class="paragraf-kecil">' + r[1] + '</span></td><td class="angka">' + sel(r[2]) + '</td><td class="angka">' + sel(r[3]) +
        '</td><td class="angka ' + kelas(r[4]) + '">' + sel(r[4]) + "</td></tr>";
    });
    bU.push('<tr class="jumlah"><td>Jumlah perubahan</td><td class="angka">' + sel(t.d_sp2d) + '</td><td class="angka">' + sel(t.d_os) + '</td><td class="angka">' + sel(dRos) + "</td></tr>");
    var kes = kesimpulan(L, X, t).map(function (k) { return "<li>" + chip(k[0], k[1]) + " <span>" + k[2] + "</span></li>"; }).join("");
    h += '<div class="grid-dua">' +
      seksi("Uraian perubahan", tabel([["Penyebab"], ["SP2D (Rp)", 1], ["OS (Rp)", 1], ["SP2D + OS (Rp)", 1]], bU, true) +
        '<p class="catatan">Pembayaran kontrak tidak mengubah SP2D + OS. Yang menggerakkan SP2D + OS: realisasi di luar kontrak, adendum nilai, kontrak baru, dan kontrak keluar.</p>', "uraian") +
      seksi("Kesimpulan", '<ul class="isi-rata pr-kesimpulan">' + kes + '</ul><p class="catatan">Kalimat disusun otomatis dengan aturan tetap dari tabel di halaman ini.</p>', "") + "</div>";

    // per unit
    var U = X.unit.filter(function (u) { return u.d_sp2d || u.d_os || u.bayar; }).sort(function (x, y) { return (y.d_sp2d + y.d_os) - (x.d_sp2d + x.d_os); });
    var tetap = X.unit.filter(function (u) { return !(u.d_sp2d || u.d_os || u.bayar); }).map(function (u) { return pendek(u.nama); });
    var bu = U.map(function (u) {
      return "<tr><td>" + e(pendek(u.nama)) + '</td><td class="angka">' + sel(u.d_sp2d) + '</td><td class="angka">' + sel(u.bayar) + '</td><td class="angka">' + sel(u.luar) +
        '</td><td class="angka">' + sel(u.adendum + u.baru + u.keluar) + '</td><td class="angka">' + sel(u.d_os) + '</td><td class="angka ' + kelas(u.d_sp2d + u.d_os) + '"><strong>' + sel(u.d_sp2d + u.d_os) +
        '</strong></td><td class="angka">' + pct(u.sp2d1 + u.os1, u.pagu) + "</td></tr>";
    });
    if (tetap.length) bu.push('<tr><td colspan="8" class="paragraf-kecil">' + (U.length ? tetap.length + " unit kerja lain tidak berubah (" + e(tetap.join(", ")) + ")." : "Tidak ada perubahan.") + "</td></tr>");
    if (!S.unit) bu.push('<tr class="jumlah"><td>Jumlah</td><td class="angka">' + sel(t.d_sp2d) + '</td><td class="angka">' + sel(t.bayar) + '</td><td class="angka">' + sel(t.luar) +
      '</td><td class="angka">' + sel(t.adendum + t.baru + t.keluar) + '</td><td class="angka">' + sel(t.d_os) + '</td><td class="angka"><strong>' + sel(dRos) + '</strong></td><td class="angka">' + pct(b.sp2d + b.os, b.pagu) + "</td></tr>");
    h += seksi("Per unit kerja", tabel([["Unit kerja"], ["Perubahan SP2D (Rp)", 1], ["Pembayaran kontrak (Rp)", 1], ["Di luar kontrak (Rp)", 1], ["Adendum, baru, keluar (Rp)", 1],
      ["Perubahan OS (Rp)", 1], ["Perubahan SP2D + OS (Rp)", 1], ["SP2D + OS akhir", 1]], bu) +
      '<p class="catatan">Di luar kontrak = perubahan SP2D − pembayaran kontrak unit itu. Persen akhir = (SP2D + OS) ÷ pagu unit.</p>', "unit");

    // FA16
    var F = L.fa16 || {};
    if (!F.ada) h += seksi("Per RO dan akun (FA16)", '<p class="paragraf-kecil">FA16 belum tersedia pada salah satu titik; rincian RO dan akun tidak bisa disusun.</p>', "");
    else if (F.sama) h += seksi("Per RO dan akun (FA16)", '<p class="paragraf-kecil">FA16 belum diperbarui (masih ' + e(tgl(F.tanggal, true)) + '). Rincian RO dan akun menyusul pada laporan sesudah FA16 diunggah.</p>', "");
    else {
      var roB = X.ro.map(function (r) { return "<tr><td>" + e(SATKER[r.satker] || r.satker) + '</td><td><span class="mono">' + e(r.kro + "." + r.ro) + "</span> " + e(r.nama) + '</td><td class="angka">' + sel(r.d) + '</td><td class="angka">' + pct(r.real, r.pagu) + "</td></tr>"; });
      roB.push('<tr class="jumlah"><td colspan="2">Jumlah</td><td class="angka">' + sel(X.ro.reduce(function (s, r) { return s + r.d; }, 0)) + "</td><td></td></tr>");
      var akB = X.akun.map(function (r) { return "<tr><td>" + e(SATKER[r.satker] || r.satker) + " " + e(r.keg) + '</td><td><span class="mono">' + e(r.akun) + "</span> " + e(r.nama) + '</td><td class="angka">' + sel(r.d) + '</td><td class="angka">' + rp(r.pagu - r.real) + "</td></tr>"; });
      akB.push('<tr class="jumlah"><td colspan="2">Jumlah</td><td class="angka">' + sel(X.akun.reduce(function (s, r) { return s + r.d; }, 0)) + "</td><td></td></tr>");
      var ketFa = "FA16 " + tgl(F.tanggal0, true) + " → " + tgl(F.tanggal, true) + (F.beda_rentang ? "; rentang FA16 berbeda dengan rentang realisasi." : "; jumlah ≈ perubahan SP2D (FA16 tidak memuat realisasi hibah).");
      h += '<div class="grid-dua">' + seksi("Per RO (FA16)", tabel([["Satker"], ["RO"], ["Perubahan SP2D (Rp)", 1], ["% realisasi RO", 1]], roB, true) + '<p class="catatan">' + e(ketFa) + "</p>", "ro") +
        seksi("Per kegiatan dan akun (FA16)", tabel([["Satker, kegiatan"], ["Akun"], ["Perubahan SP2D (Rp)", 1], ["Sisa pagu akun (Rp)", 1]], akB, true) +
          '<p class="catatan">526312 = bantuan pemerintah tanpa kontrak; 521822 dan 526115 = pembayaran kontrak benih/pupuk.</p>', "akun") + "</div>";
      if (X.bantuan.length) {
        var bB = X.bantuan.map(function (r) { return '<tr><td><span class="mono">' + e(r.akun) + '</span></td><td><span class="mono">' + e(r.kro + "." + r.ro) + "</span> " + e(r.nama) + '</td><td class="angka">' + sel(r.d) + '</td><td class="angka">' + rp(r.pagu - r.real) + "</td></tr>"; });
        h += seksi("Akun bantuan per RO (526115 dan 526312)", tabel([["Akun"], ["RO"], ["Perubahan SP2D (Rp)", 1], ["Sisa pagu (Rp)", 1]], bB), "bantuan");
      }
    }

    // pembayaran kontrak (20 per halaman, cari)
    var q = String(S.cari || "").toLowerCase();
    var daftar = X.bayar.filter(function (k) { return !q || (k.no + " " + k.uraian + " " + lok(k) + " " + pendek(k.unit)).toLowerCase().indexOf(q) >= 0; });
    var nHal = Math.max(1, Math.ceil(daftar.length / PER_HAL)); S.hal = Math.min(Math.max(0, S.hal || 0), nHal - 1);
    var dari = S.hal * PER_HAL, tampil = daftar.slice(dari, dari + PER_HAL);
    var kB = tampil.map(function (k) {
      return "<tr><td>" + e(pendek(k.unit)) + '</td><td class="mono">' + e(k.no) + '</td><td class="sel-uraian">' + e(k.uraian) + "</td><td>" + e(lok(k)) + '</td><td class="angka">' + rp(k.nilai) +
        '</td><td class="angka">' + sel(k.d) + "</td><td>" + status(k.status) + "</td></tr>";
    });
    if (!kB.length) kB.push('<tr><td colspan="7">' + (X.bayar.length ? "Tidak ada kontrak yang cocok dengan pencarian." : "Tidak ada pembayaran kontrak pada rentang ini.") + "</td></tr>");
    h += seksi("Pembayaran kontrak · " + X.bayar.length + " kontrak",
      (X.bayar.length > 5 ? '<div class="baris-alat"><input type="search" class="input-cari" data-pr-cari placeholder="Cari nomor, uraian, lokasi" aria-label="Cari kontrak" value="' + e(S.cari || "") + '"></div>' : "") +
      tabel([["Unit kerja"], ["Nomor kontrak"], ["Uraian"], ["Lokasi"], ["Nilai kontrak (Rp)", 1], ["Pembayaran baru (Rp)", 1], ["Status"]], kB) +
      (nHal > 1 ? '<div class="pager-akun"><button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-hal="-1"' + (S.hal ? "" : " disabled") + ">‹ Sebelumnya</button>" +
        '<span aria-live="polite">Halaman ' + (S.hal + 1) + " dari " + nHal + " · kontrak " + (dari + 1) + "–" + (dari + tampil.length) + " dari " + daftar.length + "</span>" +
        '<button type="button" class="tombol tombol-sekunder tombol-kecil" data-pr-hal="1"' + (S.hal < nHal - 1 ? "" : " disabled") + ">Berikutnya ›</button></div>" : "") +
      '<p class="catatan">Jumlah pembayaran ' + rp(t.bayar) + ". Nomor, uraian, lokasi, dan nilai sama dengan tab Kontrak; nama penyedia tidak ditampilkan.</p>", X.bayar.length ? "bayar" : "");

    // adendum, baru, keluar + perubahan lain
    var ubah = X.adendum.map(function (k) { return ["Adendum nilai", k, rp(k.nilai_lama) + " → " + rp(k.nilai), k.d]; })
      .concat(X.baru.map(function (k) { return ["Kontrak baru", k, rp(k.nilai), k.d]; }), X.keluar.map(function (k) { return ["Keluar / dibatalkan", k, rp(k.nilai), k.d]; }));
    var isiUbah = ubah.length
      ? tabel([["Jenis"], ["Nomor kontrak"], ["Uraian"], ["Nilai (Rp)", 1], ["Perubahan OS (Rp)", 1]], ubah.map(function (r) {
        return "<tr><td>" + r[0] + '</td><td class="mono">' + e(r[1].no) + '</td><td class="sel-uraian">' + e(r[1].uraian) + " · " + e(pendek(r[1].unit)) + '</td><td class="angka">' + r[2] + '</td><td class="angka">' + sel(r[3]) + "</td></tr>";
      }), true)
      : '<div class="isi-rata"><p class="paragraf-kecil">Tidak ada adendum nilai, kontrak baru, atau kontrak keluar pada rentang ini.</p></div>';
    var lokasi = function (L2) { var o = []; L2.forEach(function (k) { var x = k.kab && k.kab !== "-" ? k.kab : k.provinsi; if (x && o.indexOf(x) < 0) o.push(x); }); return o; };
    var li = [];
    if (X.waktu.length) li.push("<li><strong>" + X.waktu.length + " kontrak berubah tanggal selesai</strong> (adendum waktu), mis. " + e(tgl(X.waktu[0].lama, true).replace(/,.*/, "")) + " → " + e(tgl(X.waktu[0].tgl_selesai, true).replace(/,.*/, "")) + ": " + e(lokasi(X.waktu).slice(0, 12).join(", ")) + ".</li>");
    if (X.terlambat.length) li.push("<li><strong>" + X.terlambat.length + " kontrak menjadi terlambat</strong>: " + e(lokasi(X.terlambat).slice(0, 15).join(", ")) + ".</li>");
    if (!li.length) li.push("<li>Tidak ada perubahan tanggal selesai atau kontrak yang menjadi terlambat.</li>");
    li.push("<li>Status dan tanggal tidak mengubah angka; daftar lengkap di tab Kontrak › Peringatan.</li>");
    h += '<div class="grid-dua">' + seksi("Adendum nilai, kontrak baru, dan kontrak keluar", isiUbah, ubah.length ? "ubah" : "") +
      seksi("Perubahan kontrak lain", '<ul class="paragraf-kecil isi-rata pr-daftar">' + li.join("") + "</ul>", X.waktu.length || X.terlambat.length ? "lain" : "") + "</div>";
    return h;
  }

  /* ---------- CSV (rupiah utuh) ---------- */
  function csv(L, jenis, S) {
    var X = saring(L, S || {}), nama = "perubahan-" + String(L.waktu || "").slice(0, 16).replace(/[^0-9]/g, "") + "-" + jenis + ".csv";
    var kon = function (k) { return [pendek(k.unit), k.no, k.uraian, k.kab, k.provinsi, k.kro, k.komoditas, k.nilai]; };
    var kKon = ["Unit kerja", "Nomor kontrak", "Uraian", "Kab/kota", "Provinsi", "KRO", "Komoditas", "Nilai kontrak (Rp)"];
    if (jenis === "uraian") {
      var t = L.total;
      return { nama: nama, kepala: ["Penyebab", "SP2D (Rp)", "OS (Rp)", "SP2D + OS (Rp)"], baris: [
        ["Pembayaran kontrak", t.bayar, -t.bayar, 0], ["Realisasi di luar kontrak", t.luar, 0, t.luar], ["Adendum nilai kontrak", 0, t.adendum, t.adendum],
        ["Kontrak baru", 0, t.baru, t.baru], ["Kontrak keluar / dibatalkan", 0, t.keluar, t.keluar], ["Selisih tak terurai", 0, t.tak_terurai, t.tak_terurai], ["Jumlah", t.sp2d, t.os, t.sp2d_os]] };
    }
    if (jenis === "unit") return { nama: nama, kepala: ["Unit kerja", "Pagu (Rp)", "SP2D awal (Rp)", "SP2D akhir (Rp)", "Perubahan SP2D (Rp)", "Pembayaran kontrak (Rp)", "Di luar kontrak (Rp)", "Adendum nilai (Rp)", "Kontrak baru (Rp)", "Kontrak keluar (Rp)", "OS awal (Rp)", "OS akhir (Rp)", "Perubahan OS (Rp)", "Perubahan SP2D + OS (Rp)"],
      baris: X.unit.map(function (u) { return [pendek(u.nama), u.pagu, u.sp2d0, u.sp2d1, u.d_sp2d, u.bayar, u.luar, u.adendum, u.baru, u.keluar, u.os0, u.os1, u.d_os, u.d_sp2d + u.d_os]; }) };
    if (jenis === "ro") return { nama: nama, kepala: ["Satker", "KRO", "RO", "Nama RO", "Perubahan SP2D (Rp)", "Pagu (Rp)", "Realisasi (Rp)"], baris: X.ro.map(function (r) { return [r.satker, r.kro, r.ro, r.nama, r.d, r.pagu, r.real]; }) };
    if (jenis === "akun") return { nama: nama, kepala: ["Satker", "Kegiatan", "Akun", "Nama akun", "Perubahan SP2D (Rp)", "Pagu (Rp)", "Realisasi (Rp)"], baris: X.akun.map(function (r) { return [r.satker, r.keg, r.akun, r.nama, r.d, r.pagu, r.real]; }) };
    if (jenis === "bantuan") return { nama: nama, kepala: ["Satker", "Akun", "KRO", "RO", "Nama RO", "Perubahan SP2D (Rp)", "Pagu (Rp)", "Realisasi (Rp)"], baris: X.bantuan.map(function (r) { return [r.satker, r.akun, r.kro, r.ro, r.nama, r.d, r.pagu, r.real]; }) };
    if (jenis === "bayar") return { nama: nama, kepala: kKon.concat(["Pembayaran sebelum (Rp)", "Pembayaran sesudah (Rp)", "Pembayaran baru (Rp)", "Status"]), baris: X.bayar.map(function (k) { return kon(k).concat([k.bayar_lama, k.bayar, k.d, k.status]); }) };
    if (jenis === "ubah") return { nama: nama, kepala: ["Jenis"].concat(kKon, ["Nilai lama (Rp)", "Perubahan OS (Rp)"]), baris:
      X.adendum.map(function (k) { return ["Adendum nilai"].concat(kon(k), [k.nilai_lama, k.d]); }).concat(X.baru.map(function (k) { return ["Kontrak baru"].concat(kon(k), ["", k.d]); }),
        X.keluar.map(function (k) { return ["Keluar / dibatalkan"].concat(kon(k), ["", k.d]); })) };
    if (jenis === "lain") return { nama: nama, kepala: ["Jenis"].concat(kKon, ["Tanggal selesai lama", "Tanggal selesai", "Status"]), baris:
      X.waktu.map(function (k) { return ["Adendum waktu"].concat(kon(k), [k.lama, k.tgl_selesai, k.status]); }).concat(X.terlambat.map(function (k) { return ["Menjadi terlambat"].concat(kon(k), ["", k.tgl_selesai, k.status]); })) };
    return null;
  }

  root.PerubahanTampil = { html: html, csv: csv, namaLaporan: namaLaporan, namaTitik: namaTitik, pendek: pendek, tgl: tgl, M: M, selM: selM, sel: sel, rp: rp, pct: pct, e: e, kelas: kelas, PENDEK: PENDEK };
})(typeof window !== "undefined" ? window : this);
