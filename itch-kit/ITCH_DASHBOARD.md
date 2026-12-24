# Dashboard Setup itch.io · Happy Pixel (`v1` Public)

Semua aset sudah siap di folder [`itch-kit/`](.). Ikuti panduan copy-paste di bawah agar halaman **Happy Pixel** di **itch.io** tampil seragam, cozy, dan profesional!

---

## 1. Pengaturan Dasar Proyek (Edit game)
- **Title:** `Happy Pixel`
- **Short description / tagline:** `Bangun kota pixel-art cozy di tepi sungai! Pilih Wali Kota Cewe/Cowo, atur pajak & listrik-air, plus event musiman.`
- **Project URL:** `happy-pixel` (atau `happy-pixel-public`)
- **Classification:** `Games`
- **Kind of project:** `HTML`
- **Release status:** `Released`
- **Pricing:** `$0 or donate` (Free)
- **Genre:** `Simulation`
- **Tags:** `pixel-art`, `city-builder`, `cozy`, `relaxing`, `2d`, `isometric`, `casual`, `indonesian`, `management`, `singleplayer`

---

## 2. Upload File Game (Uploads)
1. **Browser (HTML5):** upload **`dist-itch/happy-pixel-public-web.zip`**
   - Centang **“This file will be played in the browser”**
2. **Windows (Desktop):** upload **`dist-itch/happy-pixel-public-windows.zip`**
   - Centang platform **Windows** (tipe: *Executable*)

---

## 3. Pengaturan Embed Options
- **Viewport dimensions:** **`1280 × 720`** (atau **`960 × 540`**)
- **Frame options:**
  - ✅ **Fullscreen button**
  - ✅ **Mobile friendly**
  - ✅ **Automatically start on page load** *(opsional — disarankan dicentang)*
  - ❌ **Enable scrollbars** *(matikan)*

---

## 4. Upload Media Halaman Game
- **Cover Image (`630×500`):** `itch-kit/cover-630x500.png`
- **Launch Trailer Siap Upload YouTube (`65s`, `1280×720`, VP9 + audio Opus menyatu):** `itch-kit/happy-pixel-launch-trailer-youtube.webm` *(gaya Launch Trailer seperti Planet Coaster 2 — langsung upload ke YouTube tanpa perlu edit audio lagi!)*
- **Teaser Trailer Pendek (`45s`, tanpa audio):** `itch-kit/happy-pixel-trailer-45s.webm` *(+ audio `.wav` terpisah di `itch-kit/happy-pixel-trailer-bgm.wav`)*
- **Screenshots (`1280×720`, urutkan dari kiri ke kanan):**
  1. `itch-kit/screenshot-1-kota-hijau.png` — Kota hijau & Bundaran HI
  2. `itch-kit/screenshot-4-utilitas-range.png` — Jangkauan listrik & air + pulsa aliran
  3. `itch-kit/screenshot-6-wali-kota.png` — Pilih Wali Kota Cewe / Cowo
  4. `itch-kit/screenshot-2-salju-natal.png` — Musim Salju & Event Natal
  5. `itch-kit/screenshot-3-tahun-baru.png` — Event Kembang Api Tahun Baru
  6. `itch-kit/screenshot-5-musim-sakura.png` — Preview konsep Musim Semi (Sakura)

---

## 5. Tema Visual Dashboard itch.io (Edit Theme)
Klik **Edit theme** di bagian atas halaman game, lalu masukkan nilai berikut:

### Warna (Hex Codes)
| Setting itch.io | Hex Code | Fungsi |
| --- | --- | --- |
| **BG** (Background luar) | **`#1a2c48`** | Biru senja pixel-art gelap |
| **BG2** (Card / kotak konten) | **`#fff5dc`** | Parchment hangat seperti UI game |
| **Text** (Teks utama) | **`#3f261f`** | Cokelat tua hangat (kontras tinggi) |
| **Link** (Link & aksen) | **`#d9534f`** | Merah hangat atap rumah |
| **Button** (Tombol Download / Action) | **`#5eb868`** | Hijau rumput segar tombol **Bangun** |
| **Border** (jika ada) | **`#382535`** | Outline pixel game |

### Font
- **Font Utama:** **`Nunito`** *(persis sama dengan font di dalam game!)*
- *(Jika memilih font pixel untuk judul, pakai `Silkscreen` atau `Press Start 2P` di itch.io.)*

### Background & Banner
- **Background image:** upload **`itch-kit/itch-background.png`** (`1920×1080`)
  - Alignment: **Center**, **Fixed** (Parallax mati atau menyala sesuai selera), **No Repeat / Cover**
- **Banner image:** upload **`itch-kit/itch-banner.png`** (`1200×300`)

---

## 6. Deskripsi Halaman (Copy-Paste HTML)
Salin isi file **`itch-kit/itch-description.html`** ke kolom **Description** (mode HTML `<>`) di dashboard itch.io.
