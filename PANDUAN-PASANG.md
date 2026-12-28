# Panduan Pasang Frontend Toko Katalog

Repo ini hanya tampilan. Backend Apps Script toko yang sudah berjalan
(API RajaOngkir, Telegram, akun tim, buku hasil karya yang sudah
ditandai) **tidak perlu diisi ulang**.

## 1. Isi alamat backend (satu baris)

1. Buka file `assets/konfigurasi.js` di GitHub.
2. Klik ikon pensil (Edit).
3. Isi baris `backendUrl: "",` menjadi alamat `/exec` backend
   Apps Script toko, contoh:
   `backendUrl: "https://script.google.com/macros/s/AKfyc.../exec",`
4. Klik **Commit changes**.

Alamat `/exec` itu bukan rahasia. Jangan pernah menulis API key,
token Telegram, atau kata sandi di repo ini.

## 2. Terbitkan dengan GitHub Pages

1. Di repo GitHub: **Settings → Pages**.
2. Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**.
3. Klik **Save**. Tunggu 1–2 menit.
4. Alamatnya menjadi
   `https://suksesbahagia8889-ctrl.github.io/toko-katalog-rajagrafindo/`

Alternatif: impor repo ini ke Vercel (proyek statis, tanpa build).

## 3. Uji

- Buka katalog: buku asli tampil, cari buku, tambah keranjang.
- Buka `?sales=ahmad-fauzi`: foto bulat + profil tampil.
- Buka `/info-marketplace/`, `/admin/`, `/login/` lalu masuk dashboard.
- Checkout satu pesanan uji, cek invoice dan pesanan di dashboard.

## 4. Arahkan alamat lama

- Tombol marketplace di Linktree arahkan ke
  `.../info-marketplace/`.
- Bila memakai domain workers.dev, arahkan domain itu ke
  GitHub Pages/Vercel ini (pengaturan DNS/route di Cloudflare),
  supaya alamat yang sudah tersebar tetap sama.
