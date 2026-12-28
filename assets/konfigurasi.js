/* ============================================================
   KONFIGURASI TOKO KATALOG RAJAGRAFINDO — SATU FILE INI SAJA
   ------------------------------------------------------------
   Isi alamat backend Apps Script toko (yang berakhiran /exec)
   di baris backendUrl di bawah, contoh:
   backendUrl: "https://script.google.com/macros/s/AKfyc.../exec",

   Alamat ini BUKAN rahasia. API key RajaOngkir, token Telegram,
   kata sandi, dan data pesanan tetap di backend Apps Script +
   spreadsheet, TIDAK PERNAH ditulis di repo ini.
   ============================================================ */
window.KONFIG_TOKO = {
  backendUrl: "https://script.google.com/macros/s/AKfycbxQQbcrZi8qc3ar1mkUk7Kdsjf1UtxHQIumkD0UyL8NGQPvJ_d1RxiR02bZ_9KxYRYqSw/exec",
  namaToko: "Rajagrafindo Persada",
  whatsappAdmin: "6285624598883",
  sales: [
    {
      slug: "abdul-kohar", nama: "Abdul Kohar", jabatan: "Marketing 1",
      wilayah: "Purwakarta, Subang, Sukabumi, Kota Sukabumi, Cianjur",
      bio: "Membantu kampus, instansi, sekolah, dan penulis di wilayah layanannya memilih buku resmi Rajagrafindo Persada serta berkonsultasi tentang penerbitan naskah secara resmi ber-ISBN.",
      whatsapp: "6281320114706",
      foto: "https://lh3.googleusercontent.com/d/1Uqr8MmV_UISpV4tAsEn8MgDNCqlBoTIr=w1000"
    },
    {
      slug: "ahmad-fauzi", nama: "Ahmad Fauzi", jabatan: "Marketing 2",
      wilayah: "Garut, Tasikmalaya, Ciamis, Banjar, Pangandaran",
      bio: "Ahmad Fauzi, Koordinator Perwakilan Bandung PT RajaGrafindo Persada (Rajawali Pers). Fokusnya penjualan buku akademik, kemitraan kampus dan instansi, serta layanan pendukung bagi penulis.",
      whatsapp: "6285624598883",
      foto: "https://lh3.googleusercontent.com/d/1cYDv9rU85TqOU3QMNdxT21ct1EEvR05x=w1000"
    },
    {
      slug: "candra", nama: "Candra", jabatan: "Marketing 3",
      wilayah: "Kota Cirebon, Cirebon, Indramayu, Kuningan, Majalengka, Sumedang",
      bio: "Melayani kampus, instansi, sekolah, dan penulis di wilayah layanannya untuk kebutuhan buku resmi Rajagrafindo Persada dan konsultasi penerbitan naskah ber-ISBN.",
      whatsapp: "6285133433416",
      foto: "https://lh3.googleusercontent.com/d/1jBxRgLQWj4-_qqIrrcELZuX8EbR9onnT=w1000"
    }
  ],
  marketplace: [
    { nama: "TikTok Shop", sub: "/ Tokopedia", chip: "♪", chipKelas: "tiktok",
      persen: "18,5%", lebar: 18.5, lebarBar: 97,
      perPesanan: "+ Rp1.250 / pesanan",
      contoh: "±Rp80.250", tautan: "https://www.tiktok.com/@user6826275881904" },
    { nama: "Shopee", sub: "dengan Gratis Ongkir XTRA", chip: "S", chipKelas: "shopee",
      persen: "19%", lebar: 19, lebarBar: 100,
      perPesanan: "+ Rp1.250 / pesanan",
      contoh: "±Rp79.750", tautan: "https://shopee.co.id/rajagrafindobandung" },
    { nama: "Lazada", sub: "bisa naik sampai ±19%*", chip: "L", chipKelas: "lazada",
      persen: "9,5%", lebar: 9.5, lebarBar: 50,
      perPesanan: "+ Rp1.250 / pesanan",
      contoh: "±Rp89.250", tautan: "https://www.lazada.co.id/shop/rajagrafindo-persada-bandung" },
    { nama: "Blibli", sub: "dari harga buku", chip: "B", chipKelas: "blibli",
      persen: "11–13,5%", lebar: 13.5, lebarBar: 71,
      perPesanan: "kisaran indikatif",
      contoh: "±Rp86.500–89.000",
      tautan: "https://www.blibli.com/merchant/rajagrafindo-persada/RAP-70719?pickupPointCode=PP-3593620" }
  ]
};
