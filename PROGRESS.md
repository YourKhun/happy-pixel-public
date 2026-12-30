# Happy Pixel Public — progres

Diperbarui 30 Desember 2026. Ini **edisi Public**, bukan Happy Pixel v6.6 atau proyek Coffin. Untuk melanjutkan pekerjaan, mulai dari [HANDOFF.md](HANDOFF.md).

## Status versi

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
