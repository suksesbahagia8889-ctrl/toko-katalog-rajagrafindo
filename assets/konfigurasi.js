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
      whatsapp: "6281320114706",
      foto: "https://lh3.googleusercontent.com/d/1Uqr8MmV_UISpV4tAsEn8MgDNCqlBoTIr=w1000"
    },
    {
      slug: "ahmad-fauzi", nama: "Ahmad Fauzi", jabatan: "Marketing 2",
      wilayah: "Garut, Tasikmalaya, Kota Tasikmalaya, Ciamis, Banjar, Pangandaran",
      whatsapp: "6285624598883",
      foto: "https://lh3.googleusercontent.com/d/1cYDv9rU85TqOU3QMNdxT21ct1EEvR05x=w1000"
    },
    {
      slug: "candra", nama: "Candra", jabatan: "Marketing 3",
      wilayah: "Kota Cirebon, Cirebon, Indramayu, Kuningan, Majalengka, Sumedang",
      whatsapp: "6285133433416",
      foto: "https://lh3.googleusercontent.com/d/1jBxRgLQWj4-_qqIrrcELZuX8EbR9onnT=w1000"
    }
  ],
  marketplace: [
    { nama: "TikTok Shop / Tokopedia", persen: "18,5%*", lebar: 18.5,
      contoh: "±Rp80.250", tautan: "https://www.tiktok.com/@user6826275881904" },
    { nama: "Shopee", persen: "19%*", lebar: 19,
      contoh: "±Rp79.750", tautan: "https://shopee.co.id/rajagrafindobandung" },
    { nama: "Lazada", persen: "9,5%*", lebar: 9.5,
      contoh: "±Rp89.250", tautan: "https://www.lazada.co.id/shop/rajagrafindo-persada-bandung" },
    { nama: "Blibli", persen: "11–13,5%*", lebar: 13.5,
      contoh: "±Rp86.500–89.000",
      tautan: "https://www.blibli.com/merchant/rajagrafindo-persada/RAP-70719?pickupPointCode=PP-3593620" }
  ]
};
