# Handoff — Happy Pixel Public

## Batas proyek

Kerjakan hanya `D:\Game AI\Happy Pixel Public`, repo `YourKhun/happy-pixel-public`, branch `main`. **Jangan tertukar** dengan folder induk `D:\Game AI`, edisi original v6.6, maupun Coffin. [PROGRESS.md](PROGRESS.md) memisahkan apa yang sudah tayang, berubah lokal, dan belum diuji.

Titik masuk pemain: [halaman itch.io](https://yourkhun.itch.io/happy-pixel) (game disematkan) atau [GitHub Pages mandiri](https://yourkhun.github.io/happy-pixel-public/). HP dan laptop, halaman mandiri dan iframe, serta browser yang berbeda tidak dijanjikan memakai save yang sama. Pertahankan identitas publik v1; savefix ini bukan klaim rilis v2.

## Peta berkas

| Lokasi | Peran / yang harus dijaga |
| --- | --- |
| `src/template.html`, `src/style.css`, `src/phone.css`, `src/tutorial.css` | Kerangka dan layout desktop/HP; urutan script biasa di template berpengaruh pada global game. |
| `src/model.js`, `src/game.js`, `src/play.js`, `src/home.js` | Model dan katalog, HUD/pengaturan, input/loop game, serta layar utama Start/Continue. Jangan membuka kota kosong dan menyimpannya otomatis saat read gagal. |
| `src/storage.js` | Baca, validasi, migrasi, salinan pemulihan, status simpan, autosave. DB `HappyPixelPublic`, schema `1`, store `saves`, slot `original`, save format `2`. Pertahankan backward read v1, key `happy-pixel-public.pending.original` dan `happy-pixel-public.legacy.original`. Jangan rename/reset untuk “memperbaiki” data. |
| `src/pwa.js`, `src/sw.js` | Offline earnings, surat, PWA/cache dan pembaruan. Jangan beralih versi dengan memaksa reload saat save gagal/tertunda. Cache aset bukan database progres. |
| `surat.json` | Daftar entri JSON publik, dipaketkan oleh build dan dapat dimuat ulang oleh game. Skema yang ada mencakup `id`, `judul`, `judulId`, `tanggal`, `tanggalId`, `isi`, `isiId`. Jaga ID, validasi, dan pemetaan EN/ID. **Jangan salin teks surat asli, surat personal, token atau kunci apa pun ke handoff/chat.** |
| `loading.js` di root | Bootstrap layar pemuatan publik, preferensi bahasa, animasi maskot pixel, progres dan interaksi. Dimuat oleh template lalu disisipkan saat build; elemen `hpLoading` dipakai saat startup. Jangan mengganti dengan aset/versi personal. |
| `src/i18n.js`, `src/tutorial.js`, `src/season.js` | Lokalisasi, tutorial, event dan hadiah. Pertahankan kesetaraan EN/ID, aturan klaim dan tahun suvenir. |
| `src/world.js`, `src/pixel.js`, `src/architecture.js`, `src/life.js`, `src/props.js`, `src/touch.js`, `src/audio.js` | Rendering kota, objek, kehidupan, kontrol sentuh dan audio yang sudah ada. Tidak ada perubahan konten dalam patch save. |
| `assets/`, `icons/` | Aset publik/font dengan lisensi dan ikon PWA. |
| `build.cjs`; `index.html`, `Happy Pixel.html`, `sw.js` di root | Sumber build dan keluaran statisnya. Edit sumber di `src/` atau `loading.js`, lalu build; jangan edit keluaran saja. |
| `tests/`, `tests/save-reopen.cjs` | Uji fitur dan regresi simpan. Tes baru bekerja hanya dengan server loopback dan profil sementara khusus; jangan pakai direktori profil pemain. |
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
node tests/save-reopen.cjs
```

Cek nama kota, jalan, saldo, Continue, profil uji dibuka ulang, timestamp uji berumur tiga hari, primary hilang/tidak valid, mirror rusak, dan jalur iframe dibatasi. Status `LIMIT` pada uji iframe berarti data lintas kunjungan **tidak terbukti persisten** di konteks itu, bukan hasil lulus penyimpanan. Jangan jalankan test lama yang tidak terkait sebagai pengganti uji ini.

## Rilis — instruksi saja, belum dilakukan

1. Bangun dan uji seperti di atas. Pastikan perubahan sumber dan keluaran HTML sesuai, staged diff bersih dari aset privat/pekerjaan lain. Arsipkan kandidat sebelumnya di luar `dist-itch/` sebelum menjalankan packager. Jangan ganti nama DB/slot demi rilis.
2. **GitHub Pages:** sumber deployment diverifikasi read-only melalui Pages API: `branch main, path /`, tipe *legacy*. Setelah Rafi menyetujui publikasi ke Pages, dorong **commit yang sudah ditinjau** ke `origin/main`. Tunggu status deployment selesai; cek alamat Pages, build yang dimuat, dan uji Continue di profil uji. Jangan push sebagai bagian dari handoff ini.
3. **itch.io HTML5:** untuk kandidat yang sudah disiapkan, gunakan **`dist-itch/happy-pixel-public-web-savefix.zip`**, bukan ZIP web lama. Jika harus membangun ulang seluruh paket, pakai `node build-itch.cjs` di Windows setelah menyimpan arsip penting; periksa zip yang baru. Dalam dashboard edit **Happy Pixel**, gunakan jenis `HTML`, unggah ZIP web dengan `index.html` di root; pilih **This file will be played in the browser**, pertahankan opsi mobile/fullscreen sesuai `itch-kit/ITCH_DASHBOARD.md`. Jangan hapus file tayang lama sebelum peralihan aman atau merilis tanpa izin. Verifikasi versi unggahan dan lakukan playtest dari halaman itch yang benar. Mengunggah ke itch adalah langkah **terpisah** dari push ke GitHub.
4. **Windows:** bukan bagian dari upload patch web. Jika diminta kelak, packager membuat `dist-itch/happy-pixel-public-windows.zip` (Windows EXE + `www/`); uji quit/reopen dua kali di profil **khusus uji**, termasuk perubahan port launcher. Baru tawarkan unggahan Windows jika pass dan disetujui.
5. **Sebelum mengklaim selesai ke pemain:** gunakan akses uji terbatas bila tersedia; uji iPhone/Chrome HP dan Brave laptop pada konteks itch nyata. Buat kota uji, catat nama/saldo, pastikan tersimpan, tutup browser penuh, buka kembali di browser/tautan yang sama tanpa clear data; bedakan Continue dari Import JSON. Jangan klaim live pass dari hasil localhost.

## Tugas berikutnya: kata-kata Rafi

> Oke, nanti aku mau ada tambahan juga, jadi selesain dulu aja yang itu

> Seingat aku waktu itu nambahinnya tentang apa ya, tentang kayak nambahin beberapa bangunan gitu loh

“Yang itu” adalah prioritas save/recovery. Belum ada spesifikasi penambahan bangunan tertentu. Pabrik/PLTN/Monas/Istana Presiden adalah teaser yang **sudah ada**, bukan daftar baru yang disetujui. Selesaikan cek save perangkat nyata dan konfirmasi bangunan yang dimaksud sebelum mulai implementasi tambahan.
