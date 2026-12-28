/* Toko Katalog Rajagrafindo — frontend statis.
   Semua data/rahasia di backend Apps Script; file ini hanya tampilan. */
(function () {
  "use strict";
  var K = window.KONFIG_TOKO || {};
  var akar = document.body.getAttribute("data-akar") || "./";

  window.rupiah = function (n) {
    return "Rp" + Number(n || 0).toLocaleString("id-ID");
  };
  window.aman = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* Menu navigasi sama di semua halaman */
  var menu = document.getElementById("menu");
  if (menu) {
    var tautan = [
      ["Katalog", akar], ["Cetak Buku", akar + "cetak-buku/"],
      ["Info Marketplace", akar + "info-marketplace/"],
      ["Admin", akar + "admin/"], ["Login", akar + "login/"],
      ["Dashboard", akar + "dashboard/"]
    ];
    var sini = location.pathname;
    menu.innerHTML = '<div class="menu"><div class="menu-dalam">' +
      '<a class="merek" href="' + akar + '">Rajagrafindo <span>Persada</span></a><nav>' +
      tautan.map(function (t) {
        var aktif = sini.replace(/\/$/, "") ===
          new URL(t[1], location.href).pathname.replace(/\/$/, "");
        return '<a href="' + t[1] + '"' + (aktif ? ' class="aktif"' : "") + ">" + t[0] + "</a>";
      }).join("") + "</nav></div></div>";
  }

  /* Panggil backend Apps Script (POST JSON sebagai text/plain,
     cara resmi menghindari preflight CORS Apps Script). */
  window.apiToko = function (aksi, data) {
    if (!K.backendUrl) {
      return Promise.reject(new Error(
        "Alamat backend belum diisi di assets/konfigurasi.js"));
    }
    var isi = Object.assign({ aksi: aksi }, data || {});
    return fetch(K.backendUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(isi)
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || d.ok === false) {
        throw new Error((d && d.error) || "Backend menolak permintaan.");
      }
      return d;
    });
  };
  window.backendSiap = !!K.backendUrl;

  /* Popup penyimpanan berhasil / gagal */
  window.popupSimpan = function (berhasil, pesan) {
    var p = document.getElementById("popup-simpan");
    if (!p) {
      p = document.createElement("div");
      p.id = "popup-simpan"; p.className = "popup";
      document.body.appendChild(p);
    }
    p.textContent = berhasil ? "✓ " + (pesan || "Penyimpanan berhasil")
                             : "✕ " + (pesan || "Gagal menyimpan");
    p.classList.toggle("gagal", !berhasil);
    requestAnimationFrame(function () { p.classList.add("tampil"); });
    clearTimeout(p._t);
    p._t = setTimeout(function () { p.classList.remove("tampil"); }, 3200);
  };

  /* Keranjang (localStorage pembeli) */
  window.keranjang = {
    ambil: function () {
      try { return JSON.parse(localStorage.getItem("keranjang_rgp") || "[]"); }
      catch (e) { return []; }
    },
    simpan: function (isi) {
      localStorage.setItem("keranjang_rgp", JSON.stringify(isi));
      window.perbaruiTombolKeranjang();
    },
    tambah: function (buku) {
      var isi = this.ambil();
      var ada = isi.filter(function (i) { return String(i.id) === String(buku.id); })[0];
      if (ada) ada.jumlah += 1;
      else isi.push({ id: buku.id, judul: buku.judul, penulis: buku.penulis,
        isbn: buku.isbn, tahun: buku.tahun, harga: buku.harga,
        berat: buku.berat || 500, jumlah: 1 });
      this.simpan(isi);
      window.popupSimpan(true, "Masuk keranjang: " + buku.judul);
    }
  };
  window.perbaruiTombolKeranjang = function () {
    var el = document.getElementById("tombol-keranjang");
    if (!el) return;
    var n = window.keranjang.ambil()
      .reduce(function (a, i) { return a + i.jumlah; }, 0);
    el.textContent = "🛒 Keranjang (" + n + ")";
  };

  window.salesDariUrl = function () {
    var slug = new URLSearchParams(location.search).get("sales") ||
      location.pathname.split("/").filter(Boolean).pop();
    return (K.sales || []).filter(function (s) { return s.slug === slug; })[0] || null;
  };
  window.fotoBulat = function (s, ukuran) {
    return '<div class="foto-bulat" style="width:' + ukuran + "px;height:" + ukuran +
      'px"><img src="' + aman(s.foto) + '" alt="' + aman(s.nama) +
      '" referrerpolicy="no-referrer" loading="lazy"></div>';
  };
})();
