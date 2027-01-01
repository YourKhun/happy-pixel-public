# Handoff — Happy Pixel Public

## v1.4.0 · 1 Januari 2027

Kandidat lokal v1.4.0 di atas v1.3.0 (`7e9172d`), rilis sebelumnya yang sudah berhasil dipublikasikan. Kandidat ini belum di-push, diberi tag atau di-deploy. Tunggu persetujuan Rafi sebelum publikasi.

- Public EN/ID, kanal A, database `HappyPixelPublic`. Prioritas 4 dan 5 mencakup konflik save antartab, pemulihan setelah keluar, optimasi kota besar, kurva harga, pajak dan XP. Lihat [PROGRESS.md](PROGRESS.md) untuk angka dan daftar suite.
- Jalankan `node build.cjs` sebelum pengujian. 9 suite lulus dari folder `tests/` dengan perintah `node tests/<nama>.cjs` untuk setiap berkas. Daftarnya meliputi `release.cjs`, `save-reopen.cjs`, `i18n-en-id.cjs`, `en-full-audit.cjs`, `utility-range.cjs`, `stage6-move-and-coins.cjs`, `city-stress.cjs`, `economy.cjs`, `upgrade-city.cjs`.
- `tests/city-stress.cjs` menguji peta padat, gerakan kamera 3×, sprite, pemulihan dan konflik antartab. `tests/economy.cjs` mencakup 60 hari ekonomi serta rute semua misi. `tests/upgrade-city.cjs` menjalankan HTML dan service worker dari commit rilis sebelumnya di loopback, lalu menguji pembaruan nyata di origin uji yang sama. Commit lama harus tersedia di Git lokal.
- Pengujian memakai Windows PowerShell 5.1, Node, Brave headless dan profil OS sementara. Layar emulasi mencakup 320×568, 360×740, 390×844, 568×320 dan 844×390. Salinan layar HP lokal ada di `work/priority45/`. Tidak ada perangkat Android/iOS yang terdeteksi, ADB tidak tersedia. Uji HP fisik, Safari/iOS asli, dan verifikasi kandidat di server rilis masih tertunda.
- Uji fisik yang disarankan memakai kota uji terpisah. Coba zoom dan geser pada 3×, pindah aplikasi saat menyimpan, buka lagi dalam orientasi berbeda, dan pastikan dialog konflik dapat mengunduh salinan lalu memuat versi terbaru. Pertahankan semua save pemain.
- ZIP lokal `dist-itch/happy-pixel-public-v1.4.0-web.zip` berisi 9 file terverifikasi dan berukuran 193.564 byte. SHA-256 `223524449CCE79C90719796E2CAAE8997B4F36655FD49D12DC5F85298B86D270`. ZIP v1.3.0 tetap utuh. Tag Public `v1.4.0` akan memicu workflow itch.io. Gunakan hanya setelah mendapat izin. Abaikan perubahan trailer, `dist-itch/` dan `work/`.

Bagian berikut merekam status saat kandidat lama disiapkan.

## Public v1.3.0 · 31 Desember 2026

Kandidat lokal pada `main` di `YourKhun/happy-pixel-public` melanjutkan patch save `519ffa9`. Rilis daring terakhir yang dicatat adalah v1.2.0 (`6446612`). Bahasa awal EN dengan pilihan ID, kanal A dan basis data `HappyPixelPublic`. Belum ada push, tag v1.3.0 atau deploy untuk kandidat ini.

Prioritas 3 selesai dan diuji secara lokal. Lihat [PROGRESS.md](PROGRESS.md) untuk tabel radius, formula, hasil simulasi dan daftar suite. Semua angka dihitung saat `calculate()` berjalan. Pertahankan `SAVE_VERSION=3`, `DB_SCHEMA=1`, slot `original`, migrasi v1/v2 serta kode `HP3:`. Jangan memakai profil browser atau save pemain asli.

- `src/model.js` menghitung cakupan, penerima unik, kapasitas pendidikan, pekerjaan dan pendapatan. Perpustakaan aktif menambah paling banyak 1 XP per hari saat pergantian hari.
- `src/world.js` menggambar radius saat pasang, pindah dan inspeksi. Kamera kembali ke posisi semula saat dialog ditutup. `src/game.js` serta `src/style.css` menampilkan rincian dan ringkasan di Kepuasan serta Kelola.
- Ulangi `node build.cjs` lalu jalankan suite yang dicatat di progres dari root repo. `tests/release.cjs` menguji simpanan lama, layanan, simulasi 60 hari dan UI. Gunakan HTTP loopback dengan profil OS sementara. Uji HP fisik dan verifikasi daring setelah rilis masih tertunda.
- Label jangkauan EN ada di `src/i18n.js`. Uji `save-reopen.cjs` juga memeriksa agar dialog Save info di atas Home dapat menerima ketukan. Brave dapat memblokir penyimpanan iframe. Pemain bisa membuka versi mandiri dan memindahkan progres dengan kode save jika masih tersedia.
- Paket `dist-itch/happy-pixel-public-v1.3.0-web.zip` hanya untuk Public. `node stage-itch-web.cjs --out dist-itch/web-stage --tag v1.3.0` sudah memvalidasi 9 file. SHA-256 ZIP adalah `06A94EE1782E25C62406F98E254B7E20111DB773E724BB3AE04252A12F5DBC94`. Jangan commit `work/`, `dist-itch/` atau perubahan trailer.
- Tunggu izin eksplisit Rafi untuk push `main` dan tag Public `v1.3.0`. Tag memicu `.github/workflows/itch-deploy.yml` ke `yourkhun/happy-pixel:html5`. Setelah mendapat izin, verifikasi Pages, hasil workflow, iframe dan tautan mandiri. Bagian versi lama di bawah adalah riwayat.

## Public v1.2.1 · 30 Desember 2026

- Status: **kandidat lokal teruji & ter-commit secara lokal; belum di-push ke GitHub, belum diberi tag `v1.2.1`, belum diunggah ke itch.io**.
- Perubahan utama: peringatan penyimpanan iframe itch.io (Brave Shields, Safari, mode privat) + tautan versi mandiri, permintaan `navigator.storage.persist()` non-blocking, dan **Salin/Tempel Kode Save (`HP3:`)** di Pengaturan, `LOAD CITY`, dan `Save info`.
- Paket HTML5 itch.io terbaru: **`dist-itch/happy-pixel-public-v1.2.1-web.zip`** (`186.841` byte; SHA-256 `5d344160f4d80f0fb69cfd4beb2bd71b5973153117f11d9e7577f96538bed3f5`).
- Semua tes rilis (`release`, `save-reopen`, `i18n-en-id`, `en-full-audit`, `utility-range`, `stage6-move-and-coins`) **PASS**.

## Public v1.2.0 · 30 Desember 2026

- Status: **sudah dirilis ke GitHub Pages (`6446612`) & itch.io HTML5 (`v1.2.0`, run `52794392037`)**.
- Fitur utama v1.2.0 (lihat rincian di [PROGRESS.md](PROGRESS.md)): aktivasi **27 bangunan Wave 2** (`src/wave2.js`, total **51 aktif** + **16 teaser Wave 3 terlihat** / 55 total terkunci), 5 tipe jalan/jembatan terhubung jaringan (`isRoad` / `isDragRoad` / `isBridge`), **`future_bridge`** di sungai + pembukaan **seberang sungai di Level 3**, serta **Misi 11–15** hingga 1.200 warga. `SAVE_VERSION = 3` dan kompatibilitas save v1/v2/v3 tetap utuh.
- Paket HTML5 itch.io terbaru: **`dist-itch/happy-pixel-public-v1.2.0-web.zip`** (`185.309` byte; SHA-256 `e412891dec03535dbc6668a0a39a3fd79e6c0cf2a62b9f388ee3d4c226bfa792`; 9 berkas termasuk `index.html` & `version.json` di root). ZIP v1.1.0/v1.0.0 lama tidak ditimpa.
- Uji lokal lulus (`node build.cjs`, `tests/release.cjs`, `tests/save-reopen.cjs`, `tests/i18n-en-id.cjs`, `tests/en-full-audit.cjs`, `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs`, plus audit visual & EN Wave 2 penuh di profil uji sementara). **Perangkat HP fisik** dan **deploy live v1.2.0** masih terbuka.

## Public v1.1.0 · 30 Desember 2026

Status: **sudah dirilis ke GitHub Pages (`d745fac`) & itch.io HTML5**.
- Fitur utama v1.1.0 (lihat rincian lengkap di [PROGRESS.md](PROGRESS.md)): katalog 106 entri (`src/buildings.js`: 24 bangunan aktif Gelombang 1 + 82 terkunci Gelombang 2–5), 11 sprite baru (`src/neighborhood.js`) + lot `cafe` 2×2 (footprint lama tetap utuh), tutorial pompa air & warung, tombol panen `Collect all / Ambil Semua` (`src/harvest.js`), jaringan listrik & air mengikuti jalan tersambung, format save **v3** dengan checksum + salinan `previous` + backward read **v1/v2** (`src/storage.js`), notifikasi pembaruan & catatan rilis (`src/updates.js`, `version.json`), serta lokalisasi EN/ID terverifikasi.
- Paket HTML5 itch.io terbaru: **`dist-itch/happy-pixel-public-v1.1.0-web.zip`** (`173.542` byte; SHA-256 `898545111a8378d8e8ea7b9f74db9ac1c74b85ad5d8f84642e93e35d6d8c616c`; 9 berkas termasuk `index.html` & `version.json` di root). **Jangan** mengunggah `happy-pixel-public-web.zip` atau `happy-pixel-public-web-savefix.zip` — keduanya build v1.0.0 lama.
- Uji lokal lulus di Brave desktop + Playwright profil sementara (`tests/release.cjs`, `tests/save-reopen.cjs`, `tests/i18n-en-id.cjs`, `tests/en-full-audit.cjs`, `tests/utility-range.cjs`, `tests/stage6-move-and-coins.cjs`, serta verifikasi migrasi v1/v2 → v3 & smoke test ZIP).
- Batasan yang masih terbuka: **perangkat HP fisik (Android Chrome / iPhone Safari) belum diuji**, **iframe itch.io nyata & GitHub Pages live belum diuji** untuk v1.1.0, dan **paket Windows v1.1.0 belum dibangun/diuji**. Instruksi lama di bawah yang menyebut `savefix` merekam kondisi v1.0.0 sebagai referensi historis.

## Batas proyek

Kerjakan hanya `D:\Game AI\Happy Pixel Public`, repo `YourKhun/happy-pixel-public`, branch `main`. **Jangan tertukar** dengan folder induk `D:\Game AI`, edisi original v6.6, maupun Coffin. [PROGRESS.md](PROGRESS.md) memisahkan apa yang sudah tayang, berubah lokal, dan belum diuji.

Titik masuk pemain: [halaman itch.io](https://yourkhun.itch.io/happy-pixel) (game disematkan) atau [GitHub Pages mandiri](https://yourkhun.github.io/happy-pixel-public/). HP dan laptop, halaman mandiri dan iframe, serta browser yang berbeda tidak dijanjikan memakai save yang sama. Pertahankan identitas publik v1; savefix ini bukan klaim rilis v2.

## Peta berkas

| Lokasi | Peran / yang harus dijaga |
| --- | --- |
| `src/template.html`, `src/style.css`, `src/phone.css`, `src/tutorial.css` | Kerangka dan layout desktop/HP; urutan script biasa di template berpengaruh pada global game. |
| `src/buildings.js`, `src/model.js`, `src/game.js`, `src/harvest.js`, `src/play.js`, `src/home.js` | Katalog 106 entri (24 aktif + 82 terkunci), model/jaringan utilitas, panen `Collect all`, HUD/pengaturan, input/loop game, serta layar utama Start/Continue. Jangan membuka kota kosong dan menyimpannya otomatis saat read gagal. |
| `src/storage.js` | Baca, validasi, checksum FNV-1a, migrasi v1/v2 → v3, salinan pemulihan & `previous`, status simpan, autosave. DB `HappyPixelPublic`, schema `1`, store `saves`, slot `original`, save format `3`. Pertahankan backward read v1 & v2, key `happy-pixel-public.pending.original` (+ `.previous`) dan `happy-pixel-public.legacy.original`. Jangan rename/reset untuk “memperbaiki” data. |
| `src/pwa.js`, `src/updates.js`, `src/sw.js`, `version.json` | Offline earnings, surat, pemeriksaan versi berkala + banner reload aman + modal release notes EN/ID, serta PWA/cache. Jangan beralih versi dengan memaksa reload saat save gagal/tertunda. Cache aset bukan database progres. |
| `surat.json` | Daftar entri JSON publik, dipaketkan oleh build dan dapat dimuat ulang oleh game. Skema yang ada mencakup `id`, `judul`, `judulId`, `tanggal`, `tanggalId`, `isi`, `isiId`. Jaga ID, validasi, dan pemetaan EN/ID. **Jangan salin teks surat asli, surat personal, token atau kunci apa pun ke handoff/chat.** |
| `loading.js` di root | Bootstrap layar pemuatan publik, preferensi bahasa, animasi maskot pixel, progres dan interaksi. Dimuat oleh template lalu disisipkan saat build; elemen `hpLoading` dipakai saat startup. Jangan mengganti dengan aset/versi personal. |
| `src/i18n.js`, `src/tutorial.js`, `src/season.js` | Lokalisasi, tutorial, event dan hadiah. Pertahankan kesetaraan EN/ID, aturan klaim dan tahun suvenir. |
| `src/world.js`, `src/pixel.js`, `src/architecture.js`, `src/neighborhood.js`, `src/life.js`, `src/props.js`, `src/touch.js`, `src/audio.js` | Rendering kota, 11 bangunan baru Gelombang 1 + lot 2×2, objek, kehidupan, kontrol sentuh dan audio. |
| `assets/`, `icons/` | Aset publik/font dengan lisensi dan ikon PWA. |
| `build.cjs`, `stage-itch-web.cjs`, `.github/workflows/itch-deploy.yml`; `index.html`, `Happy Pixel.html`, `sw.js` di root | Sumber build, staging HTML5 lintas platform untuk `butler`, workflow deploy otomatis itch.io, dan keluaran statisnya. Edit sumber di `src/` atau `loading.js`, lalu build; jangan edit keluaran saja. |
| `tests/`, `tests/release.cjs`, `tests/save-reopen.cjs` | Uji rilis v1.1.0, fitur, EN/ID, dan regresi simpan. Tes bekerja hanya dengan server loopback dan profil sementara khusus; jangan pakai direktori profil pemain. |
| `dist-itch/` | ZIP/staging lokal (diabaikan Git). Kandidat savefix berbeda nama dari ZIP tayang. `build-itch.cjs` membersihkan folder ini sebelum membangun paket web dan Windows: amankan kandidat/arsip yang hendak dipertahankan dahulu. |
| `itch-kit/`, `pratinjau/`, `work/` | Materi toko, pratinjau, dan QA. Jangan ikut men-stage perubahan trailer/thumbnail yang bukan ruang lingkup. |

## Keputusan yang dipertahankan

- Progres harus bisa dilanjutkan di konteks browser yang sama tanpa impor manual. JSON tetap cadangan portabel, **bukan** solusi utama. Saat storage tidak dapat dibaca, jangan menyamakan kegagalan baca dengan bukti “belum ada save”. Pilih data valid berprogres; jaga data tidak kompatibel agar bisa dipulihkan. Simpan hanya setelah operasi benar-benar berhasil; jelaskan penyimpanan terbatas jika perlu.
- Tidak menjanjikan perpindahan data antar-origin/perangkat tanpa ekspor/impor. Untuk iframe terbatas, tawarkan akses ke host mandiri secara eksplisit; jangan mengirimkan data atau mengalihkan pemain diam-diam.
- Utamakan verifikasi save sebelum konten baru. Pertahankan visual isometrik, dukungan sentuh, menu utama kota hidup, maskot, Inggris default + Indonesia, dan Bundaran HI yang sudah dimainkan. Tidak ada persetujuan menambah login, cloud sync, atau mengubah ekonomi/hadiah.
- Source fix lokal **tidak sama** dengan memperbarui game yang dimainkan orang. Jangan push atau upload ketika diminta membuat handoff/commit lokal saja.

## Menjalankan dan menguji

Dari root proyek pada PowerShell:

```powershell
node build.cjs
python -m http.server 4173 --bind 127.0.0.1
```

Buka `http://127.0.0.1:4173/` di profil uji dan pertahankan port/host yang sama untuk uji buka ulang. Hentikan server dengan Ctrl+C. Untuk regressi: gunakan Playwright yang sudah tersedia dan browser Chromium/Brave. Konfigurasi yang telah diuji di laptop ini:

```powershell
$env:NODE_PATH = Join-Path $HOME '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$env:BROWSER_BIN = 'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe'
node tests/release.cjs
node tests/save-reopen.cjs
```

Cek nama kota, jalan, saldo, Continue, profil uji dibuka ulang, timestamp uji berumur tiga hari, primary hilang/tidak valid, mirror rusak, dan jalur iframe dibatasi. Status `LIMIT` pada uji iframe berarti data lintas kunjungan **tidak terbukti persisten** di konteks itu, bukan hasil lulus penyimpanan. Jangan jalankan test lama yang tidak terkait sebagai pengganti uji ini.

## Rilis — instruksi saja, belum dilakukan

1. Bangun dan uji seperti di atas. Pastikan perubahan sumber dan keluaran HTML sesuai, staged diff bersih dari aset privat/pekerjaan lain. Arsipkan kandidat sebelumnya di luar `dist-itch/` sebelum menjalankan packager. Jangan ganti nama DB/slot demi rilis.
2. **GitHub Pages:** sumber deployment diverifikasi read-only melalui Pages API: `branch main, path /`, tipe *legacy*. Setelah Rafi menyetujui publikasi ke Pages, dorong **commit yang sudah ditinjau** ke `origin/main`. Tunggu status deployment selesai; cek alamat Pages, build yang dimuat, dan uji Continue di profil uji. Jangan push sebagai bagian dari handoff ini.
3. **itch.io HTML5:** untuk kandidat **v1.1.0** yang sudah disiapkan, gunakan **`dist-itch/happy-pixel-public-v1.1.0-web.zip`** (bukan `happy-pixel-public-web.zip` maupun `happy-pixel-public-web-savefix.zip`). Jika harus membangun ulang seluruh paket, pakai `node build-itch.cjs` di Windows setelah menyimpan arsip penting; periksa zip yang baru. Dalam dashboard edit **Happy Pixel**, gunakan jenis `HTML`, unggah ZIP web dengan `index.html` & `version.json` di root; pilih **This file will be played in the browser**, pertahankan opsi mobile/fullscreen sesuai `itch-kit/ITCH_DASHBOARD.md`. Jangan hapus file tayang lama sebelum peralihan aman atau merilis tanpa izin. Verifikasi versi unggahan dan lakukan playtest dari halaman itch yang benar. Mengunggah ke itch adalah langkah **terpisah** dari push ke GitHub.
   - **Deploy otomatis itch.io via GitHub Actions + `butler`:** tersedia di `.github/workflows/itch-deploy.yml` (memakai `stage-itch-web.cjs`).
     - Buat API key di `https://itch.io/user/settings/api-keys`, lalu simpan sebagai secret repo **`BUTLER_API_KEY`** di *Settings → Secrets and variables → Actions* (**jangan** taruh di repo atau chat).
     - Variabel repo opsional: `ITCH_TARGET` (default `yourkhun/happy-pixel`) dan `ITCH_CHANNEL` (default `html5`).
     - Pemicu rilis: push tag versi (mis. `git tag v1.1.0 && git push origin v1.1.0`) atau jalankan manual lewat tab **Actions → Deploy HTML5 to itch.io → Run workflow** (mendukung opsi `dry_run` untuk uji build & validasi artefak tanpa mengunggah ke itch.io).
     - Khusus unggahan `butler` **pertama kali** pada channel baru, buka dashboard edit itch.io, centang **This file will be played in the browser** pada file channel `html5`, verifikasi game bisa dimainkan, lalu arsipkan/nonaktifkan ZIP manual lama.
4. **Windows:** bukan bagian dari upload patch web. Jika diminta kelak, packager membuat `dist-itch/happy-pixel-public-windows.zip` (Windows EXE + `www/`); uji quit/reopen dua kali di profil **khusus uji**, termasuk perubahan port launcher. Baru tawarkan unggahan Windows jika pass dan disetujui.
5. **Sebelum mengklaim selesai ke pemain:** gunakan akses uji terbatas bila tersedia; uji iPhone/Chrome HP dan Brave laptop pada konteks itch nyata. Buat kota uji, catat nama/saldo, pastikan tersimpan, tutup browser penuh, buka kembali di browser/tautan yang sama tanpa clear data; bedakan Continue dari Import JSON. Jangan klaim live pass dari hasil localhost.

## Tugas berikutnya: kata-kata Rafi

> Oke, nanti aku mau ada tambahan juga, jadi selesain dulu aja yang itu

> Seingat aku waktu itu nambahinnya tentang apa ya, tentang kayak nambahin beberapa bangunan gitu loh

“Yang itu” adalah prioritas save/recovery. Belum ada spesifikasi penambahan bangunan tertentu. Pabrik/PLTN/Monas/Istana Presiden adalah teaser yang **sudah ada**, bukan daftar baru yang disetujui. Selesaikan cek save perangkat nyata dan konfirmasi bangunan yang dimaksud sebelum mulai implementasi tambahan.
