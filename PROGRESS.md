# Happy Pixel Public — progres

Diperbarui 30 Desember 2026. Ini **edisi Public**, bukan Happy Pixel v6.6 atau proyek Coffin. Untuk melanjutkan pekerjaan, mulai dari [HANDOFF.md](HANDOFF.md).

## v1.1.0 · 30 Desember 2026

Status: **siap lokal (belum di-push ke GitHub, belum diunggah ke itch.io, belum dipublikasikan)**.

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
