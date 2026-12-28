# DESIGN.md — Portal Monev Ditjenbun

Acuan tampilan untuk membangun portal di `evaluasibun-dev.github.io/monev` dan halaman kerja Apps Script.
Semua halaman, publik maupun yang butuh login, harus terlihat sebagai satu situs.

- Mockup acuan: https://claude.ai/artifact/VmQEve7UkMxkYoVCznAvtY (28 layar)
- Rencana pembangunan: https://claude.ai/artifact/JJFjziak42McHoctA2GpKW
- Versi: 13 November 2026; tema Monev (warna dashboard kontrak lama, Plus Jakarta Sans, pita hijau tua di kepala halaman) disetujui pemilik portal 15 November 2026

---

## 1. Prinsip

1. **Angka dulu, hiasan tidak ada.** Pengguna utama adalah pimpinan dan tim monev yang membuka portal untuk satu angka. Setiap layar dibuka dengan angka yang paling sering ditanyakan.
2. **Satu sumber, satu angka.** Angka yang sama tampil identik di semua halaman, PPT, PDF, dan Excel. Rumus ada di halaman Tentang data, bukan tersebar di kode tampilan.
3. **Asal data selalu terlihat.** Setiap halaman menulis sumber dan waktu datanya (contoh: "MyIntress diunduh 13 Nov 2026, 15.30 WIB").
4. **Warna punya arti.** Hijau tua (hutan) = identitas, pita kepala halaman, dan aksi utama; emas = aksi utama di atas pita dan penanda (kicker). Warna status hanya dipakai untuk status. Biru dan ungu hanya untuk asal kontrak (MyIntress dan manual).
5. **Bahasa Indonesia baku dan lugas.** Huruf kapital di awal kalimat saja. Tombol menyebut hasilnya ("Simpan dan terbitkan", bukan "Submit").
6. **Ponsel diperlakukan serius.** Pimpinan membuka Beranda dari ponsel; tabel lebar menggulir di dalam wadahnya sendiri.

---

## 2. Token

Tulis sebagai variabel CSS di `:root`. Komponen hanya memakai variabel, tidak menulis kode warna langsung.

### 2.1 Warna

```css
:root {
  color-scheme: light;

  /* dasar */
  --bg:            #F3F5F0;  /* latar halaman */
  --surface:       #FFFFFF;  /* kartu, tabel */
  --surface-muted: #F3F5F0;  /* kotak di dalam kartu, kepala tabel */
  --surface-sunk:  #E3E8E2;  /* wadah sub-tab, latar pratinjau dokumen */
  --line:          #D8DED6;  /* garis kartu dan input */
  --line-soft:     #E8EDE6;  /* garis antarbaris tabel */

  /* teks */
  --ink:           #17201B;  /* teks utama */
  --ink-2:         #3E4A43;  /* teks isi sekunder */
  --ink-3:         #5E6963;  /* keterangan, label kecil */

  /* identitas (tema Monev) */
  --brand:         #1F4D3A;  /* hijau hutan: aksi utama, tautan, bar realisasi, garis aksen kartu */
  --brand-strong:  #163A2B;  /* teks di atas brand-soft, tautan saat hover */
  --brand-soft:    #E3F1E7;  /* chip LOLOS, baris terpilih */
  --brand-mid:     #6FB08A;  /* bar outstanding, CPCL */
  --leaf:          #2E7D4F;  /* hijau daun: aksen kedua */
  --report:        #1F3A68;  /* khusus laporan harian dan dokumen cetak */

  /* pita kepala halaman (§3) */
  --band:          #1F4D3A;  --band-ink: #FFFFFF;  --band-sub: #D4E4DA;
  --band-garis:    rgba(255,255,255,.22);  --band-isi: rgba(255,255,255,.10);
  --gold:          #F2C14E;  --gold-ink: #2A2208;  /* kicker, tombol utama dan tombol Halaman kerja di atas pita, garis menu aktif */

  /* status */
  --ok-bg: #E3F1E7;    --ok-fg: #1F4D3A;     /* LOLOS, sesuai jadwal, terverifikasi */
  --warn-bg: #FBF0DC;  --warn-fg: #8A5A0E;   /* PERINGATAN, perlu dipercepat */
  --bad-bg: #F8E5E0;   --bad-fg: #A3341B;    /* GAGAL, tertinggal jauh, lewat batas */
  --info-bg: #E3EEF6;  --info-fg: #2F6690;   /* INFO, sedang diperiksa */
  --neutral-bg: #E8EDE6; --neutral-fg: #3E4A43; /* belum, tetap, data belum ada */

  /* asal kontrak */
  --src-myintress-bg: #E3ECF7; --src-myintress: #1D4E89;
  --src-manual-bg:    #EDE9FE; --src-manual:    #5B21B6;

  /* sumber dana */
  --abt-bg: #F3E8D5; --abt-fg: #7A4A12;      /* ABT; Reguler memakai --ok-* */

  /* ekspor */
  --export-ppt: #C2410C;   /* tombol unduh PPT */
  --export-pdf: #8E1F12;   /* tombol unduh PDF */
  /* Excel memakai --brand */

  --focus: #C9851A;   /* emas tanah; di atas pita memakai --gold */
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
    --bg: #111814; --surface: #18211B; --surface-muted: #1F2A23; --surface-sunk: #0D130F;
    --line: #2E3B33; --line-soft: #253029;
    --ink: #E6ECE7; --ink-2: #C3CDC6; --ink-3: #9AA69F;
    --brand: #4FB07E; --brand-strong: #9ED8B6; --brand-soft: #1E3A2B; --brand-mid: #2F6B4A;
    --band: #14271E; --band-ink: #F1F5F2; --band-sub: #B9CDBF; --gold: #E8B84A; --gold-ink: #241C06; --leaf: #5FB487;
    --report: #8FB0E3;
    --ok-bg: #1E3A2B;   --ok-fg: #9ED8B6;
    --warn-bg: #3D2A16; --warn-fg: #F2B77A;
    --bad-bg: #3F1E1A;  --bad-fg: #F1A69B;
    --info-bg: #1B2C42; --info-fg: #9EC2F0;
    --neutral-bg: #253029; --neutral-fg: #C3CDC6;
    --src-myintress-bg: #1B2C42; --src-myintress: #9EC2F0;
    --src-manual-bg: #2B2140;    --src-manual: #C9B5F5;
    --abt-bg: #3A2C18; --abt-fg: #E8C48E;
    --focus: #E8B84A;
  }
}
:root[data-theme="dark"] { /* salin isi blok gelap di atas */ }
```

Kontras teks utama terhadap latar di kedua tema minimal 4,5 : 1 (diperiksa 15 Nov 2026: putih di pita 9,6; emas di pita 5,7; teks di tombol emas 9,4; ink-3 di latar 5,2). Teks di atas chip status memakai pasangan `-fg` dengan `-bg` yang sama.

### 2.2 Tipografi

| Peran | Huruf | Ukuran | Tebal | Dipakai untuk |
|---|---|---|---|---|
| Judul halaman | Plus Jakarta Sans | 26–38 px (ponsel 24), putih di atas pita | 800 | "Anggaran", "Kontrak" |
| Penanda (kicker) | Plus Jakarta Sans | 14 px, emas | 700 | "Beranda" di atas judul |
| Judul bagian | Plus Jakarta Sans | 18–20 px | 800 | Judul kartu dan seksi |
| Angka utama | Plus Jakarta Sans | 26–34 px | 700 | Kartu angka (KPI) |
| Isi | Plus Jakarta Sans | 14–15 px | 400 | Paragraf, tabel, form |
| Label | Plus Jakarta Sans | 12–13 px | 500–600 | Label kartu, keterangan sumber |
| Chip | Plus Jakarta Sans | 11–12 px | 600–700 | Status, sumber, peran |
| Kode dan nomor kontrak | IBM Plex Mono | 12 px | 500 | `EP-01…`, KRO |
| Dokumen cetak (PDF, laporan A3/16:9) | Arial | min. 10 pt | 400/700 | Semua keluaran resmi |

```css
--font-display: "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif;
--font-body: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Consolas, monospace;
--font-print: Arial, Helvetica, sans-serif;
```

Angka di tabel memakai `font-variant-numeric: tabular-nums` dan rata kanan.

### 2.3 Ruang, sudut, garis

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--space-1…6` | 4, 8, 12, 16, 20, 28 px | Jarak antarelemen |
| `--radius-sm` | 8 px | Tombol kecil, input tabel, sel |
| `--radius-md` | 10–12 px | Tombol, input, filter bar |
| `--radius-lg` | 14–16 px | Kartu dan seksi |
| `--radius-pill` | 999 px | Chip, tombol tahun |
| Garis | 1 px `--line` | Semua batas; tidak ada bayangan |
| Penanda pilihan | 2 px | Kartu atau langkah yang sedang dipilih |

Tidak ada bayangan, gradien, atau efek kaca.

---

## 3. Tata letak

```
┌──────────────────────────────────────────────────────────────┐
│ Monev Ditjenbun [TA 2026 ▾]  Beranda Anggaran …  [Halaman kerja]│ pita hijau tua (--band)
├──────────────────────────────────────────────────────────────┤
│  Judul halaman                       [aksi] [aksi] [unduh]   │
│  [Sub-tab | Sub-tab | Sub-tab]                               │
│  ┌ filter bar ─────────────────────── sumber & waktu data ┐  │
│  ┌ kartu angka ┐┌──────┐┌──────┐┌──────┐                    │
│  ┌ seksi: grafik ───────────┐┌ seksi: daftar ─────────────┐ │
│  ┌ seksi: tabel lebar (gulir horizontal di dalam seksi) ───┐ │
└──────────────────────────────────────────────────────────────┘
```

- **Pita kepala (tema Monev):** kepala, menu atas, dan judul halaman menyatu dalam satu pita `--band` selebar layar. Nama portal, judul (800), dan menu putih; penanda (kicker) emas; menu aktif = latar `--band-isi` + garis bawah emas 3 px; tombol Halaman kerja dan tombol utama di judul = emas (`--gold`, teks `--gold-ink`); tombol sekunder di pita = `--band-isi` + garis `--band-garis`. Sub-tab, saringan, kartu, dan isi berada di latar terang di bawah pita. Bilah bawah ponsel tetap putih.
- Kartu angka diberi garis aksen kiri 4 px `--brand` (seperti KPI dashboard kontrak lama).
- Lebar isi maksimum 1320 px, padding 24–28 px, rata kiri.
- Grid kartu angka: `repeat(auto-fit, minmax(190px, 1fr))`, jarak 12 px.
- Dua seksi berdampingan: `repeat(auto-fit, minmax(460px, 1fr))`, turun jadi satu kolom di layar sempit.
- Tabel lebar dibungkus `overflow-x: auto`; badan halaman tidak boleh menggulir ke samping.
- **Kartu angka tidak boleh menyisakan baris yang lebih pendek** (mis. 3+1 atau 4+3). Jumlah kartu tetap 4 → `.grid-kartu-empat` (satu baris; 2×2 di ponsel); 7 → `.grid-kartu-tujuh` (satu baris; di layar ≤ 1100 px kartu pertama selebar baris lalu 2 kolom). Angka kartu tidak boleh terpotong.
- **Seksi yang berdampingan sama tinggi.** Isi panjang (tabel, daftar, keterangan) tidak memanjang ke bawah melebihi seksi di sebelahnya: dibagi per halaman dengan tombol ‹ Sebelumnya / Berikutnya › di bawah isi (`Monev.bagiHalaman` di `assets/js/bagi-halaman.js`, tinggi mengikuti seksi sebelah, paling sedikit beberapa baris per halaman; bila bertumpuk di layar sempit, jumlah baris tetap per halaman). Seksi yang lebih pendek direntang setinggi sebelahnya **tanpa ruang kosong di bawah isi**: daftar/bar diberi `.isi-rata` (baris dibagi rata setinggi kartu), tabel pendek `.tabel-isi` (baris meregang), grafik mengisi tinggi seksi (`tinggi` fungsi di `grafik.js`), atau isi panjang di kartu sebelah dibagi per halaman. Ruang kosong yang tersisa paling banyak setinggi satu baris. Baris jumlah tabel selalu tampil dan tetap menjumlah semua baris. Pengecualian: daftar Perlu perhatian di Beranda tetap rapat di bagian atas kartu, tidak dibagi rata (keputusan pemilik portal 15 Des 2026).
- Viewport: `width=device-width, initial-scale=1, viewport-fit=cover`, dengan padding `env(safe-area-inset-*)`.

**Ponsel (< 640 px):** menu atas diganti bilah bawah empat ikon-teks (Beranda, Anggaran, Kontrak, Bantuan). Unggah data dan Panel admin hanya lewat tombol Halaman kerja. Kartu angka dua kolom.

---

## 4. Navigasi dan alamat

### 4.1 Menu atas (sama di semua halaman)

`Beranda · Anggaran · Kontrak · Bantuan · Unggah data`

Laporan harian (A3, Menteri 16:9, Narasi PM) dan paparan realisasi (PPT) hanya di halaman kerja (keputusan pemilik portal 17 Nov 2026).

Menu di atas pita: teks `--band-sub` tebal 600; menu aktif: latar `--band-isi`, teks putih tebal 700, garis bawah emas 3 px. Tinggi minimal 40 px.

### 4.2 Sub-tab

| Menu | Sub-tab |
|---|---|
| Anggaran | Realisasi anggaran · Rincian RO dan akun · Perbandingan harian · Penyebab perubahan (login) · Target serapan · Detail item dan lokasi (login) |
| Kontrak | Ringkasan · Validasi data · Temuan · Peringatan · Sandingan Sisbun · Database kontrak · Aktivitas |
| Bantuan | Jejak komoditas · Rekap nasional · Rekap per provinsi |

**Detail item dan lokasi** (pemilik portal 16 Des 2026): sub-tab Anggaran bergembok; `#anggaran-detail` hanya menampilkan tombol masuk ke halaman kerja `?page=detail` (operator berjenis data REALISASI melihat, admin memutuskan lokasi). Pagu RAW SAKTI + realisasi SP2D FA16 per detail item, pohon satker › kegiatan › KRO › RO › komponen › sub-komponen › item (volume dan satuan hanya di baris item), lokasi kab/kota dari uraian sub-komponen dicocokkan ke Master Lokus; yang tidak terbaca masuk antrean Verifikasi lokasi (Tanpa lokus untuk Produksi Benih dan KBD Tebu 238830). Tidak ada file data publik. Sub-tab ketiga **Pagu belum terkontrak** (mockup `AnggaranBelumKontrak` disetujui 16 Des 2026, dibangun 17 Des 2026): belum terkontrak = pagu − blokir − SP2D − OS kontrak per satker × KRO × akun (kolom KRO kontrak), Per RO lewat DIPA (KRO = 1 RO) atau komoditas kontrak; lingkup Bantuan barang (526111–526115, 521822) | Pengadaan lain (akun lain yang punya kontrak aktif); per provinsi hanya 526115 kawasan (RAI); DB kontrak dibaca server tanpa nama penyedia, NRK, dan nomor kontrak.

**Harga satuan** (mockup `KontrakHargaSatuan` revisi 1 disetujui pemilik portal 16 Des 2026, dibangun 17 Des 2026): halaman kerja `?page=harga` (login; operator berjenis data KONTRAK dan admin), tanpa sub-tab dan tanpa JSON publik. Harga satuan kontrak = nilai ÷ volume (pupuk: kg di uraian, bila tidak ada luas ha kolom VOLUME; pupuk ABT dikelompokkan terpisah) per kelompok barang × komoditas × satuan; pembanding: harga DIPA (RAW SAKTI), median, rata-rata tertimbang, P10–P90; tanda menyimpang menurut aturan pilihan (bawaan: harga DIPA ±20%, tanpa DIPA pagar Tukey); kelompok < 5 kontrak tidak diberi tanda; nama penyedia, nomor kontrak, dan uraian tidak ditampilkan.

Sub-tab berupa segmen di wadah `--surface-sunk`; yang aktif berlatar putih.

**Akun bantuan di Rincian RO dan akun** (pemilik portal 6 Des 2026): seksi lebar penuh "Realisasi akun bantuan 526115 dan 526312" tepat di bawah pasangan kartu Akun | Komposisi, segmen "Per RO | Per RO × satker" (baris RO bergaya `tingkat-0` berisi subtotal, satker menjorok), kepala kolom dua baris per akun (Pagu, SP2D, %, Sisa; `.kepala-akun`), selisih SP2D dibanding FA16 sebelumnya ditulis kecil (12 px) di bawah angka SP2D (`.sel-naik`), 20 baris per halaman. Di bawahnya seksi "Riwayat realisasi akun bantuan per tanggal FA16" (satu baris per tanggal FA16, 10 per halaman; titik tanpa rincian RO diberi tanda "tanpa RO"). Data `latest.json` kunci `akun_bantuan_ro` + `anggaran/akun-bantuan-riwayat.json`.

**Jenis rekap Bantuan** (keputusan pemilik portal 19 Nov 2026): Rekap nasional dan Rekap per provinsi punya segmen "BANPER | Semua akun" sebagai kontrol pertama bilah saringan (bawaan BANPER; pilihan ikut dibawa antar kedua sub-tab dan ke CSV, PDF, Excel). BANPER = akun 526 dari sheet 7 (`rekap.json`), istilah "Pagu bantuan" dan "Anggaran terbayar". Semua akun = semua akun belanja dari sheet 17 (`rekap-semua.json`), istilah "Pagu" dan "Realisasi SP2D", saringan Kegiatan menggantikan Komoditas, baris kelompok memakai gaya `tingkat-0` berisi subtotal, anggaran tanpa lokus ditunjukkan sebagai baris "di antaranya tanpa lokus" dan kartu "Tanpa lokus". Jejak, Beranda, dan Pilih tahun tetap BANPER.

**Peta sebaran Rekap nasional** (mockup `RekapNasionalPeta` disetujui pemilik portal 20 Nov 2026; `assets/js/rekap-peta.js`): di antara kartu angka dan tabel rekap, dua seksi berdampingan sama tinggi. Kiri: peta provinsi (`peta-provinsi.js`, warna `.peta-0…5`, satu skala hijau untuk semua metrik), legenda 5 kelas, daftar "Buka provinsi", Catatan data otomatis (≤ 6 butir, chip Info / Perlu dicek). Kanan: 10 provinsi Tertinggi | Terendah, baris non-wilayah "Tanpa lokus", sebaran antarprovinsi + median, Unduh CSV. Peta mengikuti bilah saringan halaman; kontrol baru hanya Metrik (Pagu bantuan/Pagu · Anggaran terbayar/Realisasi SP2D · % terbayar/% SP2D · Capaian fisik). Kelas rupiah = kuantil (batas 2 angka penting), kelas persen = 20/40/60/80%. Klik provinsi → `#bantuan-provinsi` dengan saringan dibawa. Peta tidak ikut PDF/Excel.

**Kontrak › Ringkasan: kenaikan pembayaran dan cluster sisa waktu** (mockup `KontrakKenaikanCluster` disetujui pemilik portal 14 Des 2026): di bawah kartu angka, seksi "Kenaikan pembayaran kontrak" (4 kartu: pembayaran terakhir, naik sejak titik pertama, naik 7 hari terakhir, kenaikan harian terbesar; grafik garis pembayaran kumulatif | grafik batang kenaikan per hari import atau per minggu Senin–Minggu, segmen "Per hari | Per minggu", turun = `--bad-fg`; `Monev.grafik.batang`) dari `kontrak.json` `histori` — hanya saringan unit kerja yang berlaku. Lalu seksi "Cluster kontrak menurut sisa waktu" (Lewat batas · ≤ 7 · 8–14 · 15–30 · 31–60 · > 60 hari · Tanpa tanggal selesai · Selesai, belum lunas · Selesai dan lunas · Tidak aktif bila ada; batas sama dengan tab Peringatan; Jumlah = kartu; seluruh baris bisa diklik) dan "Daftar kontrak · <cluster>" (cari, 20 kontrak per halaman dengan ‹ Sebelumnya / Berikutnya ›, CSV semua kontrak cluster). Semua saringan Kontrak berlaku untuk cluster.

**Target serapan › Proyeksi sampai akhir tahun** (mockup `AnggaranProyeksi` disetujui pemilik portal 16 Des 2026, revisi 1): di bawah 7 kartu angka Target serapan, subjudul "Proyeksi sampai 31 Des", 4 kartu (SP2D data terakhir · Proyeksi laju sekarang · Proyeksi semua kontrak dibayar · Kebutuhan per hari kerja = kartu Butuh per hari tanpa RPATA), seksi grafik (`Monev.grafik.garis`, sumbu %; Realisasi SP2D `--brand` 3 px, Proyeksi laju sekarang `--bad-fg` putus, Semua kontrak dibayar `--brand-mid` putus, Target RPATA `--export-ppt` dan tanpa RPATA `--info-fg` garis datar putus; persen akhir di legenda; segmen "Laju 10 hari kerja | Laju 5 hari kerja"), pasangan sama tinggi "OS kontrak menurut tanggal selesai" (kelompok relatif ke tanggal data kontrak: lewat batas waktu, 7 hari ke depan, sisanya sebelum akhir tahun, tanggal akhir tahun, tanpa tanggal selesai) | "Aturan penyusunan" (`.daftar-aturan`), lalu tabel "Proyeksi per unit kerja" (urut % semua kontrak dibayar menaik, baris unit bisa diklik untuk menyaring). Semua kontrak aktif dihitung dibayar sampai akhir tahun, termasuk yang lewat batas waktu dan tanpa tanggal. Proyeksi tidak mengubah target, rencana, atau GAP. Data: `target.json` (snaps per unit) + `kontrak.json` (`histori` pembayaran per unit, `kontrak[].tgl_selesai`, `sisa`); tanpa file baru. Bila `kontrak.json` tidak termuat, kartu dan garis Semua kontrak dibayar "–".

**Penyebab perubahan** (mockup `AnggaranPerubahan` disetujui pemilik portal 21 Des 2026; keputusan pemilik 21 Des 2026: hanya di halaman kerja): sub-tab bergembok `#anggaran-perubahan` → `Monev.urlMasuk('perubahan')`, sama dengan Detail item dan lokasi. Laporan pukul 10.00 dan 22.00 WIB, riwayat, dan analisis manual ada di halaman kerja Apps Script `?page=perubahan` (susunan seksi mengikuti mockup); tidak ada file JSON publik. Istilah dan format angka mengikuti bagian ini dan §6.

**Pemantauan Bank Garansi (BG)** (mockup `KontrakBankGaransi` revisi 1 disetujui pemilik portal 29 Des 2026): halaman kerja `?page=bg` (login; operator berjenis data KONTRAK dan admin), tanpa sub-tab dan tanpa JSON publik. Saldo awal BG = kolom SALDO RPATA per 1 Januari; dipantau sampai 31 Maret. Urutan: saringan satker/unit kerja dan KRO, 4 kartu (saldo awal · dibayar · penihilan · sisa), grafik penurunan | posisi dan laju, grafik kecil per satker (skala 0–100% yang sama; Per satker | Per unit kerja), resume (Per satker | Per KRO | Per RO | Satker × RO), Perlu perhatian | Riwayat unggahan, daftar kontrak 20 per halaman, aturan. Garis putus-putus `--info-fg` = penurunan merata sampai habis 31 Maret. Chip: Saldo habis · Lebih cepat · Sedikit lambat (sampai 10 poin persen di atas garis) · Tertinggal (lebih dari 10) · Belum habis (setelah 31 Maret). SP2D dan OS tidak diubah. File diunggah lewat menu Unggah data, bukan di halaman ini.

**Target serapan: satu jalur di tabel** (keputusan pemilik portal 17 Des 2026): tombol "RPATA | Tanpa RPATA" dihapus. Kartu, grafik rencana, dan Posisi per unit kerja tetap menampilkan kedua target; Rekap mingguan dan Kebutuhan serapan harian selalu memakai target RPATA (judul Rekap mingguan dan kolom Butuh menyebut "RPATA"); CSV mingguan dan harian tetap memuat keduanya.

### 4.3 Alamat halaman

Pola `#<menu>` atau `#<menu>-<subtab>`, hanya huruf kecil, angka, dan tanda hubung.
Tahun dibaca dari `data/tahun.json`; tahun yang dipilih disimpan di `localStorage` (dengan `try/catch`) dan ditampilkan di tombol "TA 2026 ▾".

| Alamat | Halaman | Login |
|---|---|---|
| `#beranda` | Beranda | Tidak |
| `#anggaran`, `#anggaran-rincian`, `#anggaran-harian`, `#anggaran-target` | Anggaran | Tidak |
| `#kontrak`, `#kontrak-temuan`, `#kontrak-peringatan`, `#kontrak-sisbun` | Kontrak (data ringkas; Sandingan Sisbun = kontrak 5888·526115 dan 5890·521822 yang belum masuk Sisbun, hanya tahun berjalan) | Tidak |
| `#bantuan`, `#bantuan-nasional`, `#bantuan-provinsi` | Bantuan | Tidak |
| `#laporan` | Pengalih ke halaman kerja Laporan harian (tidak tampil di menu) | — |
| `#tentang` | Tentang data dan rumus | Tidak |
| `#tahun` | Pilih tahun anggaran | Tidak |
| `#anggaran-detail` | Pengalih ke halaman kerja Detail item dan lokasi | Ya |
| `#anggaran-perubahan` | Pengalih ke halaman kerja Penyebab perubahan realisasi | Ya |
| Web app Apps Script | Unggah, validasi, detail item dan lokasi, penyebab perubahan realisasi (laporan 10.00/22.00 dan analisis manual), pemantauan bank garansi, verifikasi, database kontrak lengkap, laporan harian (susun, terbitkan, lihat, unduh), paparan realisasi (PPT), panel admin | Ya |

---

## 5. Komponen

### 5.1 Tombol

| Jenis | Tampilan | Contoh |
|---|---|---|
| Utama | Latar `--brand`, teks putih | Simpan dan terbitkan, Unduh Excel |
| Sekunder | Latar putih, garis `--line`, teks `--ink` | Validasi ulang, Batal |
| Bahaya | Latar `--bad-fg`, teks putih | Keluarkan kontrak |
| Unduh PPT | Latar `--export-ppt` | Unduh PPT |
| Unduh PDF | Latar `--export-pdf` | Unduh PDF |
| Upload MyIntress | Latar `--src-myintress` | Upload MyIntress |
| Upload manual | Latar `--src-manual` | Upload manual (HIBAH) |

Tinggi 44 px (36–40 px di dalam tabel dan filter bar), sudut 10 px, teks 14 px tebal 600. Fokus keyboard: `outline: 2px solid var(--focus); outline-offset: 2px`.
Satu tombol utama per kelompok aksi.

### 5.2 Chip

Bentuk pil, teks 11–12 px tebal 600–700, padding 3–5 × 8–10 px.

| Kelompok | Nilai | Warna |
|---|---|---|
| Hasil validasi | LOLOS · PERINGATAN · GAGAL · INFO | ok · warn · bad · info |
| Status komoditas | Sesuai jadwal · Perlu dipercepat · Tertinggal jauh · Data belum ada | ok · warn · bad · neutral |
| Verifikasi kontrak | Terverifikasi · Perlu konfirmasi · Belum | ok · info · neutral |
| Peringatan kontrak | lewat N hari · N hari lagi (≤ 7) · N hari lagi (≤ 30) | bad · warn · neutral |
| Sumber kontrak | MyIntress · Manual | src-myintress · src-manual |
| Sumber dana | Reguler · ABT | ok · abt |
| Peran | OPERATOR · PANEL ADMIN | info · abt |

Huruf kapital penuh hanya untuk hasil validasi (mengikuti istilah V01–V14 dan M01–M12 yang sudah dipakai) dan penanda peran. Nilai lain memakai huruf kapital di awal kata saja.

### 5.3 Kartu angka

```
┌────────────────────────┐
│ Realisasi SP2D          │  label 12 px --ink-3
│ 48,7%                   │  angka 26–34 px Plus Jakarta Sans 700
│ Rp 812,4 M dari pagu …  │  keterangan 12 px --ink-3
│ Realisasi anggaran      │  tautan asal, 12 px --brand (opsional)
└────────────────────────┘
```

Kartu angka yang punya halaman asal dibuat sebagai tautan ke halaman itu.

### 5.4 Tabel

- Kepala tabel berlatar `--surface-muted`, teks 13 px tebal 600.
- Baris dipisah garis `--line-soft`; tidak ada garis vertikal dan tidak ada warna selang-seling.
- Angka rata kanan, teks rata kiri; satuan ditulis di kepala kolom ("Nilai (Rp M)").
- Baris jumlah: garis atas 2 px `--line`, latar `#F9FAF7`, tebal 700.
- Baris yang perlu perhatian: latar `--warn-bg` dengan opasitas rendah, bukan teks merah.
- Tabel bertingkat (kegiatan → sub-komponen): indentasi 18 px per tingkat dan penanda ▸/▾.
- Setiap tabel data punya tombol "Unduh CSV".

### 5.5 Bar progres

- Tinggi 8–12 px, sudut penuh, latar `--line-soft`.
- Realisasi SP2D `--brand`, outstanding `--brand-mid` disambung di belakangnya.
- Persentase ditulis di kanan bar; bar tidak pernah tampil tanpa angkanya.

### 5.6 Grafik

- Garis: realisasi SP2D `--brand` 3 px, SP2D + OS `--brand-mid`, rencana putus-putus (`--export-ppt` untuk RPATA, `--info-fg` untuk tanpa RPATA).
- Sumbu dan kisi `--line` / `--line-soft`, label 11–12 px `--ink-3`.
- Legenda di atas grafik; tidak ada judul di dalam grafik (judul ada di kepala seksi).

### 5.7 Filter bar

Satu baris putih bergaris di atas isi halaman: dropdown (tinggi 40 px), lalu ruang kosong, lalu teks sumber dan waktu data di kanan. Semua filter punya label tersembunyi untuk pembaca layar.

### 5.8 Status sumber data

Chip berisi titik 8 px + nama sumber + waktu. Titik `--brand` bila diperbarui hari ini, `--warn-fg` bila lebih dari 2 hari.

### 5.9 Banner pemberitahuan

Latar `#FFF7E8`, garis `#F1D9B8`, teks `--abt-fg`, satu kalimat dan satu tombol aksi ("Verifikasi sekarang").

### 5.10 Dialog

Lapisan gelap `rgba(27,42,32,.45)`, kotak putih sudut 16 px, judul 20 px, tombol tutup 40 × 40 di kanan atas. Tombol di kanan bawah: sekunder lalu utama. Aksi berbahaya di kiri bawah.

### 5.11 Form

- Label 12 px tebal 600 di atas input; input tinggi 40–42 px.
- Isian yang terisi otomatis diberi chip kecil "otomatis, cek" (warna warn).
- Field wajib alasan ditulis "Alasan (wajib)".
- Pesan error di bawah field, menyebut apa yang salah dan cara memperbaikinya.

### 5.12 Langkah (stepper)

Tiga kotak sejajar: nomor dalam lingkaran 30 px, judul, keterangan. Selesai = lingkaran `--brand`; sedang berjalan = garis 2 px warna sumbernya (`--brand`, atau `--src-manual` untuk HIBAH); belum = abu-abu.

### 5.13 Keadaan kosong, memuat, dan gagal

| Keadaan | Isi |
|---|---|
| Kosong | Satu kalimat apa yang belum ada dan tombol untuk mengisinya ("Belum ada data realisasi hari ini. Unggah data realisasi") |
| Memuat | Kerangka abu-abu setinggi isi; tidak ada pemutar yang menutupi seluruh halaman |
| Gagal | Apa yang gagal, kapan data terakhir berhasil, dan tombol "Coba lagi" |
| Tahun belum dibuka | "TA 2027 dibuka setelah DIPA terbit." dan tautan ke halaman Pilih tahun |

---

## 6. Format angka dan istilah

| Hal | Format | Contoh |
|---|---|---|
| Rupiah ringkas | Rp + miliar 1 desimal | Rp 812,4 M |
| Rupiah juta | Rp + juta tanpa desimal | Rp 420 Jt |
| Rupiah lengkap (rekonsiliasi) | titik ribuan | Rp 3.977.315.566.857 |
| Persen | 1 desimal; di bawah 100 tidak pernah dibulatkan ke 100,0 (99,97% → 99,9%) | 48,7% |
| Selisih | tanda + atau − (minus sejati) | +Rp 12 Jt · −0,3 poin |
| Luas | ha, titik ribuan | 1.250 ha |
| Benih | batang atau mata, titik ribuan | 137.500 batang |
| Tanggal | tanggal bulan-singkat tahun | 13 Nov 2026 |
| Jam | 24 jam dengan titik + WIB | 15.30 WIB |

**Tabel menu Anggaran, Kontrak, dan Bantuan** (keputusan pemilik portal 17 Nov 2026): semua tabel di menu itu memakai rupiah lengkap bertitik ribuan tanpa awalan "Rp" (satuan "(Rp)" di kepala kolom, selisih dengan tanda + atau −); kartu angka, teks keterangan, chip, Beranda, dan Pilih tahun tetap Rp ringkas (M/Jt). Format: `Monev.format.ribuan`, `Monev.format.selisihRibuan`. Tabel yang berbagi lebar dengan kartu lain boleh memakai `.tabel-rapat` (huruf 12 px, jarak sel 6 px) supaya tidak menggulir.

**PDF rekap Bantuan** (keputusan pemilik portal 18 Nov 2026): PDF rekap nasional, per provinsi, dan semua provinsi memakai rupiah murni (rupiah utuh bertitik ribuan, satuan "(Rp)" di kepala kolom), sama dengan tabel di layar. Setiap kolom angka selebar isi terpanjangnya (tidak terpotong baris), huruf sebesar mungkin sampai 10 pt selama tabel muat lebar A4 lanskap (tabel nasional 16 kolom ± 6,6 pt), sisa lebar untuk kolom kegiatan lalu dibagi rata. Kartu angka Rekap nasional dan Rekap per provinsi tetap Rp ringkas. Sumber: `assets/js/rekap-dokumen.js`.

Istilah baku: SP2D, outstanding (OS), SP2D + OS, pagu, blokir, CPCL, SK penetapan, HOK, RPATA, bank garansi (BG), saldo awal BG, penihilan, sisa saldo, penurunan merata, KRO, RO, unit kerja, satker, Reguler, ABT, proyeksi laju sekarang, proyeksi semua kontrak dibayar, kebutuhan per hari kerja, penyebab perubahan, pembayaran kontrak, realisasi di luar kontrak, asal perubahan SP2D, akun kontrak belum tercatat dibayar, beda waktu pencatatan, adendum nilai, kontrak keluar, selisih tak terurai, titik pembanding, belum terkontrak, bantuan barang, pengadaan lain, di luar lingkup, harga satuan, kelompok barang, harga DIPA, rata-rata tertimbang, pagar Tukey, menyimpang.
Nama unit kerja: Sekretariat, Dit. Sawit dan Aneka Palma, Dit. Pelindungan, Dit. Semusim dan Tahunan, Dit. Hilirisasi, Dit. Perbenihan, BBPPTP Medan, BBPPTP Surabaya, BBPPTP Ambon, BPTP Pontianak.
Urutan komoditas: Kelapa, Kopi, Kakao, Pala, Lada, Jambu mete, Tebu.

---

## 7. Keluaran cetak dan unduhan

| Keluaran | Ukuran | Aturan |
|---|---|---|
| Laporan harian internal | A3 potret | Kop dan logo, warna `--report`, Arial, sumber dan jam di kaki |
| Laporan Menteri | 16:9 | Kop, satu tabel komoditas + baris jumlah, keterangan satuan |
| Rekap nasional dan provinsi | A4 lanskap PDF | Kop "Kementerian Pertanian RI — Direktorat Jenderal Perkebunan", nomor halaman "Halaman X dari Y", catatan sumber |
| Paparan realisasi | PPTX 6 slide | Susunan slide dan gambar latar mengikuti `RealisasiAssets` Apps Script yang sudah ada |
| Paparan laporan kontrak BUN | PPTX | Memakai `TEMPLATE PAPARAN BUN.pptx` |
| Excel | XLSX | Satu sheet per tabel, persentase dan jumlah sebagai rumus, baris judul dibekukan |
| Excel rekap satu provinsi | XLSX | Tombol "Excel provinsi ini" di Rekap per provinsi: sheet Provinsi, Per Kabupaten, Catatan Data; saringan sama dengan PDF provinsi ini |
| Rekap Semua akun | A4 lanskap PDF, XLSX | Judul "Rekap Anggaran dan Fisik Semua Akun"; kolom "Realisasi SP2D"; PDF nasional + tabel per jenis belanja; Excel + sheet Per Jenis Belanja dan Tanpa Lokus; nama file "Rekap Semua Akun Ditjenbun …" |

Isi angka di semua keluaran diambil dari data yang sama dengan yang tampil di layar.

**Pengecualian format angka laporan harian** (disetujui 14 Nov 2026, supaya sama dengan laporan V7): di lembar A3, lembar 16:9, dan PPTX-nya, kartu memakai miliar 2 desimal yang dipotong (pagu: miliar tanpa desimal), tabel unit kerja memakai rupiah utuh, persen 2 desimal, nama unit kerja lengkap. Panel di layar tetap memakai §6. % sisa = 100% − % (SP2D + OS). Warna lembar = token terang §2.1 (`--report`, `--brand`, `--warn-fg`, `--bad-fg`), juga di tema gelap. Sumber: `assets/js/laporan-dokumen.js`.

---

## 8. Aksesibilitas

- Semua kontrol bisa dipakai dengan keyboard; urutan fokus mengikuti urutan baca.
- Target sentuh minimal 44 × 44 px.
- Grafik punya `role="img"` dan `aria-label` berisi kesimpulannya; angkanya juga tersedia di tabel atau CSV.
- Warna tidak pernah menjadi satu-satunya pembeda: chip status selalu berisi teks.
- Hormati `prefers-reduced-motion`; tidak ada animasi otomatis selain kerangka memuat.

---

## 9. Jangan

- Membuat warna, ukuran huruf, atau jarak baru di luar token ini.
- Memakai bayangan, gradien, atau ikon dekoratif.
- Menampilkan nama supplier atau NRK di halaman publik.
- Menulis angka contoh yang terlihat seperti data asli; pakai keadaan kosong atau memuat.
- Mengganti istilah baku dengan sinonim di satu halaman saja.
- Membuat jalur unggah kedua untuk jenis file yang sama; semua unggahan lewat menu Unggah data.
