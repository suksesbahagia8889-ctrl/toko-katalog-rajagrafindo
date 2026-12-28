# Toko Katalog Rajagrafindo — Frontend

Frontend statis (tampilan saja) Toko Katalog PT RajaGrafindo Persada,
desain putih + emas profesional. Data buku, pesanan, akun tim, ongkir,
OTP, dan semua rahasia tetap di **backend Apps Script + spreadsheet** —
tidak ada token/API key/kata sandi di repo ini.

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Katalog + keranjang + checkout (`?sales=ahmad-fauzi` dsb. untuk profil sales) |
| `/info-marketplace/` | Peringatan potongan marketplace |
| `/admin/` | Pilih Sales (foto bulat) |
| `/login/` | Login tim + OTP email |
| `/dashboard/` | Pesanan, profil, ganti kata sandi |
| `/invoice/` | Invoice A6 putih-emas (cetak/PDF) |
| `/cetak-buku/` | Cetak Buku Profesional + buku hasil karya |

Menu navigasi sama di semua halaman.

## Menghubungkan backend

Isi `backendUrl` di `assets/konfigurasi.js` dengan alamat `/exec`
backend Apps Script toko. Satu baris itu saja.

## Terbitkan

GitHub Pages: Settings → Pages → Branch `main`, folder `/ (root)`.
Atau impor repo ini ke Vercel sebagai proyek statis.
