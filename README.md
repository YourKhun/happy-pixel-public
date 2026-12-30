# Happy Pixel · Public (`v1.1.0`)

> Game simulasi kota pixel-art *cozy* untuk dimainkan di HP (Android & iPhone) maupun desktop. Pilih karakter **Wali Kota (Cewe / Cowo)**, bangun jalan & kota impianmu, bisa dimainkan offline, dan tersimpan otomatis di browser!

### [Main Langsung Sekarang → https://yourkhun.github.io/happy-pixel-public/](https://yourkhun.github.io/happy-pixel-public/)

---

## Pratinjau

![Kota Cempaka dengan tombol Ambil Semua dan bangunan Gelombang 1](pratinjau/v11-city.png)

Ambil Semua memanen koin di seluruh kota. Pengaturan menampilkan riwayat simpan terakhir, ekspor dan impor. Pembaruan bisa ditunda sampai kamu siap. Ada 11 bangunan baru dan 24 pilihan Gelombang 1, termasuk warung, TK, pemadam kebakaran, dan perpustakaan.

| Pilih Karakter Wali Kota (Cewe / Cowo) | Ubah Profil Kapan Saja |
| :---: | :---: |
| ![Intro memilih karakter wali kota Cewe atau Cowo](pratinjau/intro-avatar.png) | ![Dialog Profil kota untuk mengganti avatar Cewe atau Cowo](pratinjau/profile-avatar.png) |
| Saat mulai bermain, pilih karakter **Cewe** atau **Cowo**, isi nama wali kota, dan beri nama kotamu. | Karakter, nama wali kota, dan nama kota bisa diganti kapan saja lewat menu **Profil kota**. |

| Jangkauan Aliran Listrik (`PLTB`) | Jangkauan Aliran Air (`Menara air`) |
| :---: | :---: |
| ![Radius jangkauan listrik PLTB kuning dengan aliran di jalan](pratinjau/utility-range-power.png) | ![Radius jangkauan air bersih biru dengan aliran di jalan](pratinjau/utility-range-water.png) |
| Lihat radius **listrik** & **aliran pulsa** di jalan saat memasang, memindah, atau mengetuk **PLTB**. | Lihat radius **air bersih** & status keterjangkauan bangunan saat memasang atau mengetuk **Menara air**. |

---

## Cara Pasang di HP (Jadi Aplikasi)

**Android (Chrome):**
1. Buka **[https://yourkhun.github.io/happy-pixel-public/](https://yourkhun.github.io/happy-pixel-public/)** di Chrome.
2. Ketuk menu **⋮** → **Tambahkan ke layar utama / Instal aplikasi**.

**iPhone (Safari):**
1. Buka **[https://yourkhun.github.io/happy-pixel-public/](https://yourkhun.github.io/happy-pixel-public/)** di Safari.
2. Ketuk tombol **Share** → **Add to Home Screen / Tambahkan ke Layar Utama**.

---

## Fitur Utama

- **Pilihan Karakter Wali Kota:** pilih **Cewe** atau **Cowo** di awal permainan maupun di **Profil kota**.
- **Tutorial 7 Langkah Interaktif:** dipandu Presiden Bima mulai dari Jalan, **Kantor Wali Kota (`2×2`, gratis, 4 tingkat tampilan)**, Rumah, Air & Listrik, Toko roti, Taman, hingga Klinik (`2×2`).
- **Bangunan Multi-Petak (`1×1`–`4×4`) & Drag-to-Build:** tarik bangunan langsung dari menu, pratinjau hijau/merah (tetap tampil merah saat koin kurang), plus landmark **Bundaran HI (`3×3`, Lv 3)**.
- **Mode Pindah + Undo 10 Detik:** tata ulang kota tanpa mereset level atau koin.
- **Pajak Indonesia (APBD):** PPh 21, PPN & PPh Badan, dan PBB-P2 lengkap dengan ringkasan akuntansi.
- **Event Musiman & Audio:** musim salju otomatis di Desember, event Natal (Pohon Natal berplakat tahun), event Kembang Api Tahun Baru (1 Januari), serta musik latar & 12 efek suara prosedural.
- **PWA & Autosave Lokal:** tersimpan otomatis di browser (database terpisah `HappyPixelPublic`), mendukung main offline & unduh/muat progres JSON.

---

## Catatan Pengembang

- Build ulang setelah mengubah `src/`: jalankan `node build.cjs`.
- Build paket **itch.io** (HTML5 Web ZIP & Windows `.exe` ZIP): jalankan `node build-itch.cjs` → hasil di `dist-itch/`.
- Pengujian otomatis: `tests/public-edition.cjs` & `tests/utility-range.cjs`.
