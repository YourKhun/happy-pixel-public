# Happy Pixel Public — progres

Diperbarui 1 Januari 2027. Ini **edisi Public**, bukan Happy Pixel v6.6 atau proyek Coffin. Untuk melanjutkan pekerjaan, mulai dari [HANDOFF.md](HANDOFF.md).

## v1.4.0 · 1 Januari 2027

Kandidat lokal v1.4.0 di atas v1.3.0 (`7e9172d`), rilis sebelumnya yang sudah berhasil dipublikasikan. Kandidat ini belum di-push, diberi tag atau di-deploy. Tunggu persetujuan Rafi sebelum publikasi. Lihat [HANDOFF.md](HANDOFF.md).

### Prioritas 4 — simpanan dan performa

- Dua tab sebelumnya bisa menimpa progres satu sama lain. Dalam uji reproduksi, saldo 6.000.000 di kedua penyimpanan berubah menjadi 17. Sekarang `src/storage.js` memeriksa salinan terakhir yang dibaca tab dan membandingkan isi IndexedDB dalam transaksi tulis. Tab yang tertinggal menjeda penyimpanan. Ketuk indikator untuk menyimpan salinan JSON terlebih dulu atau memuat progres terbaru.
- Saat halaman ponsel disembunyikan atau ditutup, catatan sementara di `localStorage` melindungi transaksi yang terputus. Pemulihan hanya berlaku jika kedua sumber masih sesuai. Format tetap v3, `DB_SCHEMA=1`, slot `original`, kompatibel dengan v1/v2, tapak lama, hadiah, pohon Natal dan kode `HP3:`. Uji juga mencakup sepuluh penyimpanan beruntun, format masa depan, putus transaksi, serta kasus saat hanya satu penyimpanan tersedia.
- `src/world.js` memakai ulang data petak dan bayangan serta mengganti sprite lama saat peningkatan. `src/model.js` menghitung jumlah per jenis sekali, membandingkan jarak kuadrat, dan memakai ulang kandidat pendidikan. Simulasi memakai ulang hasil hitung kota saat populasi stabil.
- Pengukuran di PC, Brave headless, profil OS sementara dan HTTP loopback. Kota uji berisi 845 petak, 358 hunian/bisnis, dan 78 penyedia layanan area. Angka median di bawah berasal dari pemanggilan JavaScript untuk menggambar peta. Waktu presentasi layar dan FPS perangkat fisik dapat berbeda.
- Median penghitungan kota 4,5 → 3,4 ms, menggambar peta 9,1 → 2,3 ms dan mode bangun 13,9 → 2,7 ms. Pengukuran satu save asinkron besar memerlukan 220 ms pada uji terakhir. Hasil bergantung pada beban mesin.

### Prioritas 5 — ekonomi dan level

- Setelah empat kenaikan, harga berulang naik linear. Batas hunian 2,6× harga dasar, bisnis 3×, utilitas dan layanan berulang 2×. Tiga rumah pertama tetap 350 koin. Rumah ke-20 berubah dari 1.230 ke 810 dan menara air ke-20 dari 2.980 ke 1.540. Pompa ke-20 naik dari 460 ke 830. Pengembalian 50% tetap berdasarkan biaya yang tercatat saat membeli.
- Tarif bawaan tetap 9%, 11%, dan 2%. Di atas ambang, tambahan tarif efektif menjadi `selisih / (1 + selisih / skala)`, dengan skala 6 untuk pajak warga dan bisnis, 2 untuk pajak bangunan. Panel Kelola mempratinjau perubahan saldo harian dan sisa XP ke level berikutnya. Hadiah offline menandai interval yang sudah dihitung untuk mencegah penghitungan ganda. Batas 8 jam per sesi dan 16 jam per 24 jam tetap berlaku.
- Misi 1–4 memberi 20, 25, 30, dan 35 XP. Misi 5–8 memberi 40 XP, lalu misi 9–15 memberi 50 XP. Dekorasi sejenis setelah yang pertama memberi 4 XP ketika memecahkan rekor jumlah terpasang. Setiap level tetap membutuhkan 100 XP. Progres yang sudah diperoleh tidak diubah.
- Simulasi memakai langkah 5 menit game. Kota awal dengan enam ruas jalan, panen tiap tiga jam, tanpa hadiah misi atau belanja tambahan, memiliki saldo 1.732 / 2.524 / 5.560 / 9.520 pada hari berlalu ke-1 / 7 / 30 / 60. Skenario kota besar dengan pajak bawaan dan tanpa panen bertahan di 2.024 warga, 94% kepuasan dan surplus harian 1.284. Pada 1.200 warga, pajak maksimal menurunkan target populasi dari 2.024 menjadi 1.325.
- Simulasi 15 misi dimulai dengan 5.000 koin dan bonus tutorial, tanpa hibah atau pendapatan offline. Dengan ekspansi hunian dan kantor bergantian, misi 9 selesai pada hari 23 dan misi 15 pada hari 34 dengan 1.548 warga dan saldo 10.318. Uji lain yang membeli kapasitas lebih awal selesai pada hari 39. Angka ini bergantung pada tata kota, frekuensi panen dan urutan belanja.

### Verifikasi

- 9 suite lulus dari folder `tests/` dengan perintah `node tests/<nama>.cjs` untuk setiap berkas. Daftarnya meliputi `release.cjs`, `save-reopen.cjs`, `i18n-en-id.cjs`, `en-full-audit.cjs`, `utility-range.cjs`, `stage6-move-and-coins.cjs`, `city-stress.cjs`, `economy.cjs`, `upgrade-city.cjs`.
- `tests/city-stress.cjs` menguji peta padat, gerakan kamera 3×, sprite, pemulihan dan konflik antartab. `tests/economy.cjs` mencakup 60 hari ekonomi serta rute semua misi. `tests/upgrade-city.cjs` menjalankan HTML dan service worker dari commit rilis sebelumnya di loopback, lalu menguji pembaruan nyata di origin uji yang sama. Commit lama harus tersedia di Git lokal.
- Pengujian memakai Windows PowerShell 5.1, Node, Brave headless dan profil OS sementara. Layar emulasi mencakup 320×568, 360×740, 390×844, 568×320 dan 844×390. Salinan layar HP lokal ada di `work/priority45/`. Tidak ada perangkat Android/iOS yang terdeteksi, ADB tidak tersedia. Uji HP fisik, Safari/iOS asli, dan verifikasi kandidat di server rilis masih tertunda.
- Uji fisik yang disarankan memakai kota uji terpisah. Coba zoom dan geser pada 3×, pindah aplikasi saat menyimpan, buka lagi dalam orientasi berbeda, dan pastikan dialog konflik dapat mengunduh salinan lalu memuat versi terbaru. Pertahankan semua save pemain.
- ZIP lokal `dist-itch/happy-pixel-public-v1.4.0-web.zip` berisi 9 file terverifikasi dan berukuran 193.564 byte. SHA-256 `223524449CCE79C90719796E2CAAE8997B4F36655FD49D12DC5F85298B86D270`. ZIP v1.3.0 tetap utuh. Tag Public `v1.4.0` akan memicu workflow itch.io. Gunakan hanya setelah mendapat izin. Abaikan perubahan trailer, `dist-itch/` dan `work/`.

## v1.3.0 · 31 Desember 2026

Kandidat lokal Prioritas 3 di atas patch save `519ffa9`. Belum di-push atau dirilis. Lihat [HANDOFF.md](HANDOFF.md) untuk langkah berikutnya.

### Pengaruh penempatan layanan

Layanan dan penerimanya harus aktif di jaringan jalan dengan listrik dan air. Radius dihitung dari pusat tapak ke pusat tapak dengan toleransi 0,25 petak. Setiap kenaikan tingkat bangunan menambah satu petak hingga tingkat 3. Pratinjau pemasangan, pemindahan dan inspeksi menampilkan batas area. Warna abu-abu menandakan jaringan belum siap.

| Layanan | Radius tingkat 1–3 | Dampak di dalam jangkauan |
| --- | --- | --- |
| Pos polisi | 5–7 | +1 koin/hari per hunian atau bisnis dan hingga +2 kepuasan kota |
| Pemadam kebakaran | 6–8 | +1 koin/hari per hunian atau bisnis dan hingga +2 kepuasan kota |
| Kantor pos | 5–7 | +2 koin/hari per bisnis dan hingga +2 kepuasan kota dari hunian serta bisnis |
| Halte bus | 4–6 | +2 lowongan per hunian dan +1 per bisnis |
| Parkiran | 4–6 | +1 lowongan per hunian dan +2 per bisnis |
| TK, terbuka di Lv. 2 | 4–6 | 120 tempat per tingkat |
| Sekolah, Lv. 3 | 7–9 | 250 tempat per tingkat |
| Perpustakaan, Lv. 5 | 9–11 | 320 tempat per tingkat dan +1 XP per hari untuk seluruh kota, berapa pun jumlah perpustakaan aktif |

Untuk polisi, pemadam, dan pos, setiap jenis memberi `round(2 × jumlah bangunan aktif terjangkau / jumlah seluruh hunian dan bisnis aktif)`. Tanpa penerima nilainya nol. Total maksimal +6 menggantikan bonus datar lama. Satu penerima hanya mendapat satu bonus per jenis. Jika area tumpang tindih, penyedia terdekat mendapat kredit. Pendidikan mengisi daya tampung hunian terdekat mulai dari fasilitas dengan radius terkecil. Setiap tempat dihitung satu kali. Kontribusi toko buku tetap berlaku untuk seluruh kota.

Inspeksi menunjukkan jumlah hunian dan bisnis terjangkau, bonus, dan status sambungan. Ketuk hunian atau bisnis untuk mengecek layanan yang diterima. Kepuasan menunjukkan cakupan dan poin. Kelola menyertakan penghasilan area dalam saldo harian, tambahan lowongan, pendidikan efektif, dan XP harian.

### Hasil uji lokal

- Build dan pengujian memakai Windows PowerShell 5.1, Node, Playwright dan Brave headless. Semua profil OS sementara, asal HTTP loopback, dan kota uji sintetis. Cakupan visual meliputi layar 320×568, 390×844, 568×320, 844×390 dan 1280×720. Bukti lokal ada di `work/priority3/`.
- Uji rilis mencakup 8 layanan, radius dan tumpang tindih, putus jalan/listrik/air secara terpisah, XP tengah malam, ketuk dialog, kamera, 51 bangunan aktif, 16 teaser terlihat, 55 terkunci, jembatan utara Lv. 3, 15 misi, tutorial dan pemulihan save.
- Simulasi 60 hari memakai tarif bawaan, tanpa panen koin manual. Skenario awal dengan utilitas berlebih menghasilkan 288 koin dan biaya 309 per hari (−21). Setelah panel surya turun dari tingkat 3 ke 2 dan satu kantor naik dari tingkat 1 ke 2, bonus area memberi 15 dari 350 koin pendapatan awal (4,3%), +6 kepuasan, +12 lowongan, dan +1 XP per hari. Hari 1, 7, 30 dan 60 mencapai 144 warga, 77% kepuasan dan surplus 75 per hari. Saldo naik dari 10.000 ke 14.500. Angka ini khusus tata kota uji tersebut.
- Format save tetap `SAVE_VERSION=3`, `DB_SCHEMA=1`, slot `original`. Migrasi v1/v2, ekspor dan impor ulang v3 dan kode `HP3:` mempertahankan tapak lama 1×1 balai kota dan kafe, `christmasTree` serta `claimed`. Semua bonus dihitung ulang dari bangunan sehingga tidak ada data area baru di save.
- Belum diuji pada HP fisik, Safari/iOS asli atau rilis daring ini. Emulasi sentuh memakai Chromium.
- Public EN/ID lulus 6 suite di `tests/` yakni `release.cjs`, `save-reopen.cjs`, `i18n-en-id.cjs`, `en-full-audit.cjs`, `utility-range.cjs` dan `stage6-move-and-coins.cjs`. Tidak ditemukan teks Indonesia pada panel EN yang diperiksa.
- Pada iframe lintas situs lokal, Brave memblokir penyimpanan. Tombol coba lagi tetap muncul. Dialog Save info kini berada di atas Home sehingga tautan versi mandiri dan Tempel Kode Save dapat diketuk. Uji ulang memeriksa akses pointer, termasuk pembukaan formulir tempel. Penyimpanan iframe dan versi mandiri tetap terpisah.
- Paket lokal `dist-itch/happy-pixel-public-v1.3.0-web.zip`, 191.069 byte, berisi 9 file yang cocok dengan build. SHA-256 `06A94EE1782E25C62406F98E254B7E20111DB773E724BB3AE04252A12F5DBC94`. Arsip v1.2.1 tetap utuh.

## v1.2.1 · 30 Desember 2026

Status: **siap lokal (belum di-push ke GitHub, belum diunggah ke itch.io)**.

- **Perlindungan simpanan iframe itch.io & kode save (`src/storage.js`, `src/home.js`, `src/game.js`, `src/play.js`):**
  - Peringatan `#homeSaveInfo` (`⚠ Save info`) dan `storageHelp()` kini menjelaskan risiko **Brave Shields**, Safari, dan jendela privat yang dapat menghapus simpanan iframe beda domain diam-diam setelah tab ditutup, plus tautan ke versi mandiri (`yourkhun.github.io/happy-pixel-public/`) dan tombol cepat **Copy/Paste save code**.
  - Meminta `navigator.storage.persist()` secara non-blocking saat startup bila didukung browser.
  - Fitur **Salin / Tempel Kode Save (`HP3:`)** tersedia di Pengaturan, dialog `LOAD CITY`, dan `Save info` (mendukung karakter non-ASCII / emoji dan validasi checksum v3; menolak kode rusak/kosong).
- **Paket HTML5 itch.io v1.2.1:** `dist-itch/happy-pixel-public-v1.2.1-web.zip` (`186.841` byte; SHA-256 `5d344160f4d80f0fb69cfd4beb2bd71b5973153117f11d9e7577f96538bed3f5`; 9 berkas terverifikasi via `stage-itch-web.cjs --tag v1.2.1`). ZIP lama tidak ditimpa.
- **Hasil uji lokal:** `node build.cjs` (`446 KiB + sw.js`), `tests/release.cjs` (termasuk round-trip kode save `HP3:` + penolakan kode rusak/kosong), `tests/save-reopen.cjs`, `tests/i18n-en-id.cjs`, `tests/en-full-audit.cjs`, `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs` → **PASS**.

## v1.2.0 · 30 Desember 2026

Status: **sudah dirilis ke GitHub Pages (`6446612`) & itch.io HTML5 (`v1.2.0`, run `52794392037`)**.

- **Wave 2 aktif (`src/buildings.js`, `src/wave2.js`, `src/pixel.js`, `src/props.js`, `src/icons.js`, `src/world.js`, `src/life.js`):** 27 bangunan, jalan, jembatan, layanan, dan dekorasi baru aktif (total **51 bangunan aktif**: 24 Wave 1 + 27 Wave 2) dengan harga, tarif ketuk, biaya pindah, statistik, deskripsi EN/ID, sprite isometrik pixel art baru (sadar musim salju & glow malam), serta ikon auto-crop tajam.
- **Jalan, jembatan & seberang sungai (`src/model.js`, `src/storage.js`, `src/play.js`, `src/touch.js`, `src/audio.js`):** kelima tipe jalan/jembatan Wave 2 (`future_asphalt_road`, `future_sidewalk`, `future_bridge`, `future_traffic_light`, `future_highway`) tergabung ke jaringan jalan (`isRoad` / `isDragRoad` / `isBridge`), mengalirkan pulsa listrik/air, dan mendukung drag-to-build untuk jalan non-jembatan. **`future_bridge`** dapat dipasang di petak sungai (`y === -4` / `-5`) yang terhubung jalan dan dapat dibongkar kembali (jembatan V1 lama tetap terlindungi). **Seberang sungai (`y <= -6`) terbuka otomatis di Level 3** (papan kunci hilang otomatis di Lv. 3+ dan tetap terbuka untuk save V1).
- **Menu bangun lebih rapi (`src/game.js`):** `#build` kini hanya menampilkan bangunan aktif (`wave <= 2`) + **16 teaser gelombang berikutnya (`wave === 3`)**, sementara 39 entri Wave 4–5 tetap terdaftar & terkunci di `lockedTeasers` (`55` total terkunci) tanpa memenuhi bar menu.
- **Misi 11–15 (`src/model.js`):** tambahan 5 misi progresi (`Kota asri`, `Kawasan hunian baru`, `Kuliner dan belanja`, `Layanan kota berkembang`, `Kota maju`) sampai target **1.200 warga** lengkap dengan terjemahan EN/ID (`missionsEN`). Bonus layanan kota (`serviceBonus`) kini mencakup `future_post_office` dan `future_parking_lot` (maks. `6`).
- **Paket HTML5 itch.io v1.2.0:** `dist-itch/happy-pixel-public-v1.2.0-web.zip` (`185.309` byte; SHA-256 `e412891dec03535dbc6668a0a39a3fd79e6c0cf2a62b9f388ee3d4c226bfa792`; 9 berkas terverifikasi via `stage-itch-web.cjs --tag v1.2.0`). ZIP lama (`v1.1.0`, `v1.0.0`, Windows) tetap dipertahankan tanpa ditimpa.
- **Hasil uji lokal (30 Desember 2026, Brave desktop + Playwright profil uji sementara, tanpa data pemain asli):**
  - `node build.cjs` → **PASS** (`Happy Pixel v1.2 · 441 KiB (+ sw.js)`).
  - `node tests/release.cjs` → **PASS** (panen sentuh, checksum v3 + `previous` + migrasi v2, catatan rilis/offline SW, tutorial, **51 bangunan aktif + 16 teaser terlihat / 55 total terkunci + jembatan & seberang sungai Lv. 3 + 15 misi + footprint lama**, ekspor/impor).
  - `node tests/save-reopen.cjs`, `node tests/i18n-en-id.cjs`, `node tests/en-full-audit.cjs`, `node tests/utility-range.cjs`, `node tests/stage6-move-and-coins.cjs` → **PASS**.
  - Audit visual & EN Wave 2 (`verify-wave2.cjs` di folder scratch) → **PASS** (0 bocor bahasa Indonesia di 27 review + 27 inspect + Misi 11–15, seluruh 27 item dirender di screenshot siang musim salju, siang musim panas, malam, jembatan utara, dan 3 tab `#build` tanpa glitch).
- **Batasan uji:** **perangkat HP fisik (Android Chrome / iPhone Safari)** dan **konteks live GitHub Pages / iframe itch.io** untuk v1.2.0 belum diuji (menunggu persetujuan push & tag rilis).

## v1.1.0 · 30 Desember 2026

Status: **sudah dirilis ke GitHub Pages (`d745fac`) & itch.io HTML5**.

- **Katalog & gameplay (`src/buildings.js`, `src/neighborhood.js`, `src/harvest.js`, `src/model.js`):** 106 entri katalog bangunan (24 aktif Gelombang 1 bertahap Lv. 1–5 + 82 teaser terkunci Gelombang 2–5, plus 6 entri dasar/hadiah/alat Gelombang 0). Sebelas bangunan memakai sprite baru + lot `cafe` 2×2 baru, sementara bangunan lama (termasuk `cafe` `1×1` dan `hall` v1 `1×1`) mempertahankan luas petak aslinya. Tutorial 7 langkah memakai pompa air (`pump`) dan warung (`stall`) serta tetap kompatibel dengan `water`/`shop` lama. Tombol panen **Collect all / Ambil Semua** memanen koin seluruh kota (termasuk di luar layar) tanpa bisa di-rewind oleh undo. Kabel listrik dan pipa air mengalir mengikuti jaringan jalan yang tersambung.
- **Penyimpanan & migrasi (`src/storage.js`):** Format simpanan **v3** (`SAVE_VERSION = 3`) dengan checksum FNV-1a dan verifikasi baca ulang; membaca serta memigrasikan save **v1** dan **v2** tanpa menghapus data lama. `DB_NAME = 'HappyPixelPublic'`, `DB_SCHEMA = 1`, slot `original`, serta key cadangan `happy-pixel-public.pending.original` & `happy-pixel-public.legacy.original` dipertahankan. Salinan terakhir dan sebelumnya (`original.previous` / `.previous`) dijaga; data v3 rusak diarsipkan sebelum pemulihan, dan versi skema tidak dikenal tidak ditimpa. Indikator simpan (`#saveIndicator`) + log terakhir di Pengaturan.
- **Pembaruan & lokalisasi EN/ID (`src/updates.js`, `src/i18n.js`, `version.json`, `src/sw.js`):** Pemeriksaan `version.json` saat dibuka, saat kembali online, dan tiap 10 menit (tidak di-cache SW). Banner update menawarkan **Reload / Muat ulang** (menyimpan & verifikasi dulu; dibatalkan bila simpan gagal) atau **Later / Nanti**, plus modal catatan rilis EN/ID (`notes_en` / `notes`). Audit EN/ID melengkapi 106 entri katalog, `reason()` untuk teaser/jembatan, bentuk tunggal `1 tile`, serta refresh langsung label `#saveIndicator` & `#updateBanner` saat ganti bahasa.
- **Paket HTML5 itch.io v1.1.0:** `dist-itch/happy-pixel-public-v1.1.0-web.zip` (`173.542` byte; SHA-256 `898545111a8378d8e8ea7b9f74db9ac1c74b85ad5d8f84642e93e35d6d8c616c`; 9 berkas: `index.html`, `version.json`, `manifest.webmanifest`, `surat.json`, `sw.js`, dan `icons/*.png`). Seluruh 9 anggota diverifikasi byte-per-byte dan lolos smoke test ekstraksi di profil uji terpisah. ZIP lama (`happy-pixel-public-web.zip`, `happy-pixel-public-web-savefix.zip`, `happy-pixel-public-windows.zip`) **bukan** build v1.1.0 dan tetap dipertahankan tanpa ditimpa.
- **Perbaikan UX bar bangunan (tetap `v1.1.0`):** mouse wheel vertikal di bar bangunan (`#build`) langsung menggeser horizontal tanpa mengubah zoom kamera, ditambah tombol panah **`‹` / `›`** di kiri-kanan saat daftar bangunan meluap. Posisi scroll dipertahankan saat berpindah kartu dalam kategori yang sama.
- **Hasil uji lokal (30 Desember 2026, Brave desktop + Playwright profil uji sementara, tanpa data pemain asli):**
  - `node build.cjs` → lulus (`Happy Pixel v1.1 · 403 KiB (+ sw.js)`).
  - `node tests/release.cjs` → **PASS** (panen sentuh/off-screen/tap berulang/kamera, checksum v3 + `previous` + migrasi v2 + kuota + retry/pemulihan, catatan rilis + Later + blokir reload saat simpan gagal + reload aman + offline SW, tutorial + bonus, 24 bangunan aktif + 82 terkunci + layanan + footprint lama, pemulihan saat dua salinan terbaru rusak, ekspor/impor Pengaturan).
  - `node tests/save-reopen.cjs` → **PASS** (tutup/buka ulang browser penuh, fixture usia 3 hari, proteksi skema asing, kegagalan baca tidak menimpa kota kosong, pemulihan primary hilang + mirror rusak tetap dijaga, deteksi iframe terbatas + tautan mandiri tanpa auto-redirect).
  - `node tests/i18n-en-id.cjs`, `node tests/en-full-audit.cjs`, `node tests/utility-range.cjs`, `node tests/stage6-move-and-coins.cjs` → **PASS**.
  - Verifikasi profil uji terpisah tambahan → **PASS** (migrasi real **v1 → v3** & **v2 → v3** dengan arsip di slot `previous`, `Continue`, suvenir Natal 2026, audit EN/ID penuh 106 entri + switch live EN↔ID, cek layout desktop `1280×720` & mobile emulasi `390×844`, dan smoke test ekstraksi ZIP v1.1.0).
- **Batasan uji & pekerjaan tersisa:**
  - **Perangkat HP fisik (Android Chrome & iPhone Safari) belum diuji** — uji layar sentuh dan viewport kecil baru memakai emulasi Playwright desktop.
  - **Konteks live GitHub Pages dan iframe itch.io nyata belum diuji** untuk v1.1.0 (menunggu persetujuan push/upload).
  - **Paket Windows (`happy-pixel-public-windows.zip`) belum dibangun ulang/diuji** untuk v1.1.0.
  - Dua suite lama warisan edisi original (`tests/campaign.cjs` & `tests/exploit-and-save.cjs`) mereferensikan berkas arsip (`Kota Amora.html` / `arsip/`) yang tidak ada di repo Public sehingga bukan bagian gerbang rilis Public.
  - Urutan rilis: terbitkan build v1.1.0 terlebih dahulu dan pastikan dapat dimainkan, lalu pastikan `version.json` v1.1.0 terpasang sesuai; GitHub Pages dan unggahan HTML5 itch.io memiliki siklus rilis terpisah.

## Riwayat sebelum v1.1.0

| Lingkungan | Status |
| --- | --- |
| Repositori | [YourKhun/happy-pixel-public](https://github.com/YourKhun/happy-pixel-public), branch `main`. Basis rilis terakhir yang diperiksa: `eedd554` (24 Desember 2026). |
| Versi publik | **Public v1** (`package.json`: `1.0.0`). [GitHub Pages](https://yourkhun.github.io/happy-pixel-public/) dan [itch.io](https://yourkhun.itch.io/happy-pixel) adalah jalur bermain berbeda. Halaman itch menyediakan HTML5 dan Windows. Jangan menyimpulkan kedua unggahan identik hanya dari label v1. |
| Kandidat lokal | **Public v1 + savefix**, format save tetap v2 dan DB schema tetap 1. Perbaikan belum di-push, di-deploy, atau diunggah ke itch. `dist-itch/happy-pixel-public-web-savefix.zip` (162.989 byte; SHA-256 `d18f3ad1552828baaca5d854b7dd8f9e84575924a87f0d310d0b54a24617f41b`). Delapan anggota ZIP telah dicocokkan dengan berkas build. Paket upload lama tidak ditimpa. |

## Sudah ada / selesai

- City builder isometrik, avatar dan nama wali kota, tutorial 7 langkah, jalan/bangunan multipetak, layanan, anggaran, mode pindah dan undo. Bundaran HI sudah dapat dibangun mulai level 3.
- UI Inggris secara default, pilihan Indonesia, perbaikan terjemahan tutorial/dialog/event serta layar pemuatan interaktif dan kota animasi di menu utama.
- Fitur musim berdasarkan kalender game, termasuk suvenir Natal dan kembang api Tahun Baru. Keberadaan kode bukan bukti seluruh alur hadiah pada setiap host/perangkat berhasil diuji.
- Perbaikan lokal autosave: baca dan validasi IndexedDB serta salinan lokal secara terpisah; pertahankan salinan yang dapat dipulihkan setelah transaksi sukses. Jangan menulis kota baru yang kosong saat baca gagal. Versi simpanan tidak dikenal tidak ditimpa. Data lama yang valid dapat dipulihkan tanpa impor JSON ketika salah satu penyimpanan masih tersedia.
- Jika iframe membatasi akses, tersedia **Retry Save / Coba Muat Lagi** dan **Save info / Info simpanan** dengan opsi halaman mandiri. Tidak ada pengalihan otomatis. Pembaruan service worker tidak lagi memaksa reload saat pemain sedang bermain.
- Build lokal berhasil. Regresi Brave desktop menggunakan profil kosong terpisah berhasil: tutup seluruh browser lalu buka lagi (nama kota, jalan dan saldo tetap ada), fixture usia tiga hari, pemulihan ketika IDB tidak bisa dibaca atau isinya hilang, simpanan versi lain dan salinan rusak tidak ditimpa. Di iframe lintas situs lokal, Brave membatasi storage; UI menampilkan perlindungan dan tautan mandiri alih-alih mengaku sudah menyimpan.

## Belum selesai / batas bukti

1. Belum ada rilis savefix. Belum menguji kandidat persis ini pada Chrome di HP fisik, iPhone, atau iframe itch yang sebenarnya. Jeda tiga hari disimulasikan **di data uji**, bukan menunggu tiga hari atau mengubah jam perangkat.
2. Keluhan asli: setelah beberapa hari, pemain mendapati **Start Game** di Chrome HP dan Brave laptop. Tidak ada inspeksi data pemain. Penyebab persis di perangkat mereka belum terkonfirmasi. Fitur `Load City` adalah **impor JSON**, bukan syarat normal untuk Continue.
3. Save lokal terikat pada browser, profil, dan konteks situs. Mode privat, penghapusan data, atau pembatasan storage dapat menghilangkan akses ke kedua salinan. Patch ini bukan cloud sync dan tidak dapat menciptakan ulang data yang sudah hilang. Saat berganti host, **ekspor dulu dari asal → impor di tujuan**; jangan hapus storage asli untuk pengujian.
4. Windows ZIP belum diuji ulang. Launcher sumber memilih port loopback dinamis, sehingga pencocokan origin pada peluncuran berikutnya masih perlu diuji dengan profil uji. Ini hipotesis terpisah, bukan kesimpulan tentang itch HTML5.
5. Kandidat konten di katalog: Pabrik, PLTN (Lv 8), Monas (Lv 8), Istana Presiden (Lv 10) berlabel *coming soon*. Itu bukan daftar bangunan baru yang telah disetujui. Jangan implementasikan konten sebelum Rafi menentukan tambahannya.

## Urutan berikutnya

Selesaikan verifikasi savefix: QA di jalur pemain dengan data uji, laporkan tepat mana yang lolos dan mana yang dibatasi. Rilis hanya atas instruksi eksplisit. Setelah itu baru konfirmasi tambahan yang dimaksud Rafi; kutipan dan langkah serah-terima ada di [HANDOFF.md](HANDOFF.md).
