# Toko Katalog Rajagrafindo — Frontend

Frontend statis (tampilan saja) Toko Katalog PT RajaGrafindo Persada,
desain putih + emas profesional. Data buku, pesanan, akun tim, ongkir,
OTP, dan semua rahasia tetap di **backend Apps Script + spreadsheet** —
tidak ada token/API key/kata sandi di repo ini.

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Beranda Pilih Sales (foto bulat); link lama `/?sales=ahmad-fauzi` langsung ke katalog sales itu |
| `/katalog/` | Katalog + keranjang (`?sales=ahmad-fauzi` dsb. untuk profil sales) |
| `/checkout/` | Checkout terpisah dua pilihan: Pakai Ongkir (alamat otomatis bertingkat + ongkir RajaOngkir) atau Diantar sales (nama, no HP, email) |
| `/info-marketplace/` | Peringatan potongan marketplace |
| `/admin/` | Pengalihan ke beranda Pilih Sales |
| `/login/` | Login tim + OTP email |
| `/dashboard/` | Pesanan, profil, ganti kata sandi |
| `/invoice/` | Invoice A6 putih-emas (cetak/PDF) |
| `/cetak-buku/` | Cetak Buku Profesional + buku hasil karya |

Menu atas sama di semua halaman: Beranda, Info Marketplace,
Login / Dashboard. Katalog Buku & Cetak Buku adalah menu per sales
di bawah biodata sales; keduanya hanya tampil dengan sales
penanggung jawabnya (polos tanpa sales → Beranda Pilih Sales).

## Menghubungkan backend

Isi `backendUrl` di `assets/konfigurasi.js` dengan alamat `/exec`
backend Apps Script toko. Satu baris itu saja.

## Terbitkan

GitHub Pages: Settings → Pages → Branch `main`, folder `/ (root)`.
Atau impor repo ini ke Vercel sebagai proyek statis.
