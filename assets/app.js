/* Toko Katalog Rajagrafindo — frontend statis.
   Semua data/rahasia di backend Apps Script; file ini hanya tampilan. */
(function () {
  "use strict";
  var K = window.KONFIG_TOKO || {};
  var akar = document.body.getAttribute("data-akar") || "./";

  /* Harga katalog Reguler tersimpan ribuan (88 = Rp88.000).
     Normalisasi di sini supaya tampilan/WA/invoice tidak pernah
     menampilkan Rp88 untuk buku Rp88.000. */
  window.hargaPenuh = function (n) {
    var v = Number(n || 0);
    return v > 0 && v < 1000 ? Math.round(v * 1000) : Math.round(v);
  };
  window.rupiah = function (n) {
    return "Rp" + hargaPenuh(n).toLocaleString("id-ID");
  };
  window.aman = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* Slug sales aktif: ?sales= di alamat didahulukan dan disimpan
     (sessionStorage + localStorage "sales_rgp") supaya biodata
     sales tetap tampil saat pindah menu walau parameter hilang.
     Tanpa parameter dan tanpa simpanan -> tidak ada sales. */
  function salesDariSlug(slug) {
    return (K.sales || []).filter(function (x) { return x.slug === slug; })[0] || null;
  }
  var slugUrl = new URLSearchParams(location.search).get("sales") || "";
  if (!salesDariSlug(slugUrl)) {
    var segmen = location.pathname.split("/").filter(Boolean).pop() || "";
    slugUrl = salesDariSlug(segmen) ? segmen : "";
  }
  if (slugUrl) {
    try {
      sessionStorage.setItem("sales_rgp", slugUrl);
      localStorage.setItem("sales_rgp", slugUrl);
    } catch (e) { /* penyimpanan diblokir: parameter URL tetap jalan */ }
  }
  window.slugSalesAktif = function () {
    if (slugUrl) return slugUrl;
    try {
      var simpan = sessionStorage.getItem("sales_rgp") ||
        localStorage.getItem("sales_rgp") || "";
      if (!simpan && sessionStorage.getItem("token_rgp"))
        simpan = sessionStorage.getItem("pengguna_rgp") || "";
      return salesDariSlug(simpan) ? simpan : "";
    } catch (e) { return ""; }
  };
  /* Tempelkan ?sales=<slug aktif> ke tautan internal yang belum
     punya parameter sales; tautan luar/hash saja dibiarkan. */
  window.tautanSales = function (href) {
    var slug = window.slugSalesAktif();
    if (!slug || !href || href.charAt(0) === "#") return href;
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return href;
      if (!u.searchParams.get("sales")) u.searchParams.set("sales", slug);
      return u.pathname + u.search + u.hash;
    } catch (e) { return href; }
  };

  /* Dashboard wajib login: tanpa token langsung ke halaman login,
     termasuk saat halaman kembali dari cache tombol Back. */
  (function jagaDashboard() {
    if (!/\/dashboard\/?$/.test(location.pathname)) return;
    function cek() {
      var ada = false;
      try { ada = !!sessionStorage.getItem("token_rgp"); } catch (e) { }
      if (!ada) location.replace(akar + "login/");
    }
    cek();
    window.addEventListener("pageshow", cek);
  })();

  /* Identitas akun login untuk menu Profil: nama + foto akun itu
     sendiri, bukan sales yang sedang dibuka pembeli. */
  window.identitasLogin = function () {
    try {
      if (!sessionStorage.getItem("token_rgp")) return null;
      var username = sessionStorage.getItem("pengguna_rgp") || "";
      var simpan = JSON.parse(
        localStorage.getItem("identitas_rgp") || "null");
      if (simpan && simpan.username === username) return simpan;
      var s = salesDariSlug(username);
      if (s) return { username: username, nama: s.nama, foto: s.foto,
        jabatan: s.jabatan, wilayah: s.wilayah };
      var namaAkun = username === "admin" ? "Admin"
        : username === "admin-gudang" ? "Admin Gudang" : username;
      return { username: username, nama: namaAkun, foto: "",
        jabatan: namaAkun, wilayah: "" };
    } catch (e) { return null; }
  };
  window.keluarAkun = function () {
    try {
      sessionStorage.removeItem("token_rgp");
      sessionStorage.removeItem("pengguna_rgp");
      sessionStorage.removeItem("sales_rgp");
      localStorage.removeItem("sales_rgp");
      localStorage.removeItem("identitas_rgp");
    } catch (e) { }
    location.href = akar;
  };

  /* Menu utama bawah bisa di-custom per akun dari dashboard.
     Belum login: Beranda = 3 sales, Katalog, Menu, Foto, Profil.
     Sudah login: Beranda = katalog sales sendiri, POS, Menu,
     Foto, Profil. Pilihan custom tersimpan per username. */
  window.MENU_UTAMA_PILIHAN = {
    beranda: ["⌂", "Beranda"], katalog: ["📖", "Katalog"],
    pos: ["🛒", "POS"], pesanan: ["🧾", "Pesanan"],
    sample: ["🎁", "Sample"], opname: ["📦", "Opname"],
    pinjaman: ["📕", "Pinjaman"], promo: ["🔗", "Promo"],
    karya: ["📚", "Karya"], label: ["🏷️", "Label"],
    haki: ["⚖️", "HAKI"], cetak: ["🖨️", "Cetak"],
    marketplace: ["🛍️", "Marketplace"], plus: ["＋", "Menu"],
    foto: ["📷", "Foto"], profil: ["👤", "Profil"]
  };
  window.menuUtamaSaya = function () {
    var login = false, username = "";
    try {
      login = !!sessionStorage.getItem("token_rgp");
      username = sessionStorage.getItem("pengguna_rgp") || "";
    } catch (e) { }
    var bawaan = login
      ? ["beranda", "pos", "plus", "foto", "profil"]
      : ["beranda", "katalog", "plus", "foto", "profil"];
    if (login && username) {
      try {
        var simpan = JSON.parse(localStorage.getItem(
          "menu_utama_" + username) || "null");
        if (Array.isArray(simpan) && simpan.length === 5 &&
            simpan.every(function (k) {
              return window.MENU_UTAMA_PILIHAN[k]; }))
          return simpan;
      } catch (e) { }
    }
    return bawaan;
  };

  /* Menu navigasi sama di semua halaman, ?sales= selalu terbawa */
  var menu = document.getElementById("menu");
  if (menu) {
    /* Login + Dashboard satu menu saja: belum login -> halaman
       login, sudah login (token_rgp ada) -> dashboard. */
    var sudahLogin = false;
    try { sudahLogin = !!sessionStorage.getItem("token_rgp"); } catch (e) { }
    /* Beranda = Pilih Sales: tautannya TANPA ?sales= supaya
       konsumen selalu bisa memilih sales lagi. Menu lain
       membawa sales aktif. */
    /* Katalog Buku & Cetak Buku bukan menu atas: keduanya menu
       per sales di bawah biodata sales (lihat kartuProfilSales). */
    menu.innerHTML = '<div class="menu"><div class="menu-dalam">' +
      '<a class="merek" data-tanpa-sales href="' + akar + '">Rajagrafindo <span>Persada</span></a><nav>' +
      '<button type="button" id="ikon-keranjang-menu" title="Keranjang" ' +
      'aria-label="Keranjang" style="position:relative;border:0;background:none;' +
      'cursor:pointer;color:inherit;padding:9px 10px;border-radius:999px">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>' +
      '<path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>' +
      '</svg><span id="lencana-keranjang-menu" style="position:absolute;top:2px;' +
      'right:2px;background:#b3261e;color:#fff;font-size:11px;font-weight:800;' +
      'min-width:18px;height:18px;line-height:18px;border-radius:999px;' +
      'text-align:center;display:none">0</span></button>' +
      "</nav></div></div>";
    var ikonKeranjang = document.getElementById("ikon-keranjang-menu");
    if (ikonKeranjang) ikonKeranjang.onclick = function () {
      var tombol = document.getElementById("tombol-keranjang");
      if (tombol) tombol.click();
      else location.href = window.tautanSales(akar + "katalog/") + "#keranjang";
    };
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
      p.id = "popup-simpan"; p.className = "popup"; p.setAttribute("role","status"); p.setAttribute("aria-live","polite");
      document.body.appendChild(p);
    }
    p.textContent = berhasil ? "✓ " + (pesan || "Penyimpanan berhasil")
                             : "✕ " + (pesan || "Gagal menyimpan");
    p.classList.toggle("gagal", !berhasil);
    void p.offsetWidth; p.classList.add("tampil");
    clearTimeout(p._t);
    p._t = setTimeout(function () { p.classList.remove("tampil"); }, berhasil ? 3600 : 5200);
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
    var n = window.keranjang.ambil()
      .reduce(function (a, i) { return a + i.jumlah; }, 0);
    var el = document.getElementById("tombol-keranjang");
    if (el) el.textContent = "🛒 Keranjang (" + n + ")";
    var lencana = document.getElementById("lencana-keranjang-menu");
    if (lencana) {
      lencana.textContent = n;
      lencana.style.display = n ? "block" : "none";
    }
  };
  window.perbaruiTombolKeranjang();
  if (location.hash === "#keranjang") {
    setTimeout(function () {
      var tombol = document.getElementById("tombol-keranjang");
      if (tombol) tombol.click();
    }, 700);
  }

  window.salesDariUrl = function () {
    return slugUrl ? salesDariSlug(slugUrl) : null;
  };
  window.fotoBulat = function (s, ukuran) {
    return '<div class="foto-bulat" style="width:' + ukuran + "px;height:" + ukuran +
      'px"><img src="' + aman(s.foto) + '" alt="' + aman(s.nama) +
      '" referrerpolicy="no-referrer" loading="lazy"></div>';
  };

  /* Sales aktif: ?sales= di alamat didahulukan; bila tidak ada,
     pakai slug sales terakhir yang tersimpan / sales yang login.
     Alamat polos tanpa simpanan -> null (tanpa foto sales). */
  window.salesAktif = function () {
    var slug = window.slugSalesAktif();
    return slug ? salesDariSlug(slug) : null;
  };
  /* Sales sudah dipilih/dibagikan lewat link: sales lain tidak
     ditampilkan lagi di halaman mana pun, supaya aman dan jelas
     pembeli dilayani sales itu. Belum ada sales aktif: semua tampil
     untuk dipilih di Beranda. */
  window.daftarSalesTampil = function () {
    var aktif = window.salesAktif();
    return aktif ? [aktif] : (K.sales || []);
  };

  /* Menu bawah aplikasi di semua halaman: Beranda, Katalog, Plus,
     Foto, Profil (foto sales masing-masing). Dashboard punya menu
     bawahnya sendiri dengan id yang sama, jadi tidak digandakan. */
  (function menuBawahGlobal() {
    if (document.getElementById("menu-bawah-dashboard")) return;
    var sudahLoginBawah = false;
    try { sudahLoginBawah = !!sessionStorage.getItem("token_rgp"); }
    catch (e) { }
    var salesBawah = window.identitasLogin() || window.salesAktif();
    var fotoBawah = salesBawah && salesBawah.foto
      ? '<img class="foto-profil-bawah" src="' + aman(salesBawah.foto) +
        '" alt="Profil" referrerpolicy="no-referrer">'
      : '<span class="ikon-bawah">👤</span>';
    var jalur = location.pathname;
    function aktifBawah(kunci) {
      if (kunci === "katalog") return /\/katalog(\/|$)/.test(jalur);
      if (kunci === "beranda")
        return !/\/(katalog|cetak-buku|haki|info-marketplace|checkout|login|dashboard|invoice|admin)(\/|$)/.test(jalur);
      return false;
    }
    var panel = document.createElement("div");
    panel.className = "panel-plus-dashboard";
    panel.id = "panel-plus-global";
    panel.setAttribute("aria-hidden", "true");
    var babPlus = [
      ["📣", "Media Promosi", "dashboard/#bagian-media"],
      ["🧾", "Pesanan", "dashboard/#bagian-pesanan"],
      ["🛒", "POS Pameran", "dashboard/#bagian-pos"],
      ["🔗", "Link & QR Promo", "dashboard/#bagian-promo"],
      ["📚", "Hasil Karya", "dashboard/#bagian-karya"],
      ["🎁", "Sample Promosi", "dashboard/#bagian-sample"],
      ["📦", "Stok Opname", "dashboard/#bagian-opname"],
      ["📕", "Pinjaman Buku", "dashboard/#bagian-pinjaman"],
      ["🤳", "Foto Absensi", "dashboard/#bagian-absensi"],
      ["🏷️", "Label Pengiriman", "dashboard/#bagian-label"],
      ["🧭", "Menu Utama", "dashboard/#bagian-menu-utama"],
      ["📣", "Media Promosi", "dashboard/#bagian-media"],
      ["⚖️", "HAKI", "haki/"],
      ["🖨️", "Cetak Buku", "cetak-buku/"],
      ["🛍️", "Info Marketplace", "info-marketplace/"]
    ];
    panel.innerHTML =
      '<div class="kepala-plus">' +
      (salesBawah && salesBawah.foto
        ? '<img src="' + aman(salesBawah.foto) + '" alt="" referrerpolicy="no-referrer">'
        : "") +
      '<div style="flex:1"><b>' +
      aman(salesBawah ? salesBawah.nama : "Rajagrafindo Persada") +
      '</b><div style="font-size:12px;color:#7a6a3a">' +
      aman(salesBawah ? (salesBawah.jabatan || "") +
        (salesBawah.wilayah ? " · " + salesBawah.wilayah : "")
        : "Pilih sales di Beranda") +
      '</div></div>' +
      '<button type="button" id="tutup-plus-global" style="border:1px solid #e6c85a;background:#fff8e2;color:#6b4e03;border-radius:50%;width:32px;height:32px;font-weight:900">✕</button></div>' +
      '<div class="kisi-plus">' +
      babPlus.map(function (m) {
        var tujuan = (!sudahLoginBawah && m[2].indexOf("dashboard/") === 0)
          ? "login/" : m[2];
        return '<a class="item-plus" href="' +
          window.tautanSales(akar + tujuan) +
          '" style="text-decoration:none"><span style="font-size:20px">' +
          m[0] + '</span><b style="font-size:13px">' + m[1] + "</b></a>";
      }).join("") +
      (sudahLoginBawah
        ? '<button type="button" class="item-plus" id="keluar-plus-global">' +
          '<span style="font-size:20px">🚪</span><b style="font-size:13px">Keluar</b></button>'
        : '<a class="item-plus" href="' + window.tautanSales(akar + "login/") +
          '" style="text-decoration:none"><span style="font-size:20px">🔐</span>' +
          '<b style="font-size:13px">Login</b></a>') +
      "</div>";
    document.body.appendChild(panel);
    var nav = document.createElement("nav");
    nav.className = "menu-bawah-dashboard";
    nav.id = "menu-bawah-global";
    nav.setAttribute("aria-label", "Menu bawah");
    nav.innerHTML = window.menuUtamaSaya().map(function (kunci) {
      var m = window.MENU_UTAMA_PILIHAN[kunci];
      var ikon = kunci === "profil" ? fotoBawah
        : kunci === "plus"
          ? '<span class="ikon-bawah plus-bawah" id="plus-bawah-global">＋</span>'
          : '<span class="ikon-bawah">' + m[0] + "</span>";
      return '<button type="button" data-bawah-global="' + kunci + '"' +
        (aktifBawah(kunci) ? ' class="aktif"' : "") + ">" + ikon +
        '<span class="label-bawah">' + m[1] + "</span></button>";
    }).join("");
    document.body.appendChild(nav);
    var plusBuka = false;
    function aturPlusGlobal(buka) {
      plusBuka = !!buka;
      panel.classList.toggle("terbuka", plusBuka);
      panel.setAttribute("aria-hidden", plusBuka ? "false" : "true");
      var ikonPlus = document.getElementById("plus-bawah-global");
      if (ikonPlus) ikonPlus.style.transform =
        plusBuka ? "rotate(45deg)" : "rotate(0deg)";
    }
    document.getElementById("tutup-plus-global").onclick = function () {
      aturPlusGlobal(false);
    };
    var keluar = document.getElementById("keluar-plus-global");
    if (keluar) keluar.onclick = function () { window.keluarAkun(); };
    nav.querySelectorAll("[data-bawah-global]").forEach(function (btn) {
      btn.onclick = function () {
        var kunci = btn.dataset.bawahGlobal;
        var babDashboard = {
          pos: "bagian-pos", pesanan: "bagian-pesanan",
          sample: "bagian-sample", opname: "bagian-opname",
          pinjaman: "bagian-pinjaman", promo: "bagian-promo",
          karya: "bagian-karya", label: "bagian-label",
          foto: "bagian-absensi", profil: "bagian-profil"
        };
        if (kunci === "plus") { aturPlusGlobal(!plusBuka); return; }
        if (kunci === "beranda") {
          if (!sudahLoginBawah) { location.href = akar; return; }
          var id = window.identitasLogin();
          var slugSendiri = id && salesDariSlug(id.username)
            ? id.username : window.slugSalesAktif();
          location.href = akar + "katalog/" +
            (slugSendiri ? "?sales=" + encodeURIComponent(slugSendiri)
              : "");
          return;
        }
        if (kunci === "katalog") {
          location.href = window.tautanSales(akar + "katalog/");
          return;
        }
        if (kunci === "haki") {
          location.href = window.tautanSales(akar + "haki/");
          return;
        }
        if (kunci === "cetak") {
          location.href = window.tautanSales(akar + "cetak-buku/");
          return;
        }
        if (kunci === "marketplace") {
          location.href = window.tautanSales(akar + "info-marketplace/");
          return;
        }
        if (babDashboard[kunci]) {
          location.href = window.tautanSales(akar +
            (sudahLoginBawah
              ? "dashboard/#" + babDashboard[kunci] : "login/"));
        }
      };
    });
    var gulirTerakhirGlobal = 0;
    window.addEventListener("scroll", function () {
      var y = window.scrollY || 0;
      if (y > 140 && y > gulirTerakhirGlobal + 4 && !plusBuka)
        nav.classList.add("sembunyi");
      else if (y < gulirTerakhirGlobal - 4 || y <= 140)
        nav.classList.remove("sembunyi");
      gulirTerakhirGlobal = y;
    }, { passive: true });
  })();


  /* 6 efek seperti aplikasi: FAB WhatsApp, swipe hapus keranjang,
     pull to refresh, scroll snap (dummy disetujui Aji). */
  (function efekAplikasi() {
    var diDashboardLogin = /\/(dashboard|login)\/?$/.test(location.pathname);
    var salesFab = window.salesAktif();
    if (!diDashboardLogin && salesFab && salesFab.whatsapp) {
      var fab = document.createElement("a");
      fab.className = "fab-wa";
      fab.href = "https://wa.me/" + salesFab.whatsapp +
        "?text=" + encodeURIComponent("Halo " + salesFab.nama +
          ", saya mau bertanya tentang buku Rajagrafindo Persada.");
      fab.target = "_blank"; fab.rel = "noopener";
      fab.setAttribute("aria-label", "Chat WhatsApp " + salesFab.nama);
      fab.textContent = "✆";
      document.body.appendChild(fab);
    }
    /* Scroll snap: baris geser mendatar berhenti pas di item. */
    document.querySelectorAll(".menu-per-sales,.baris-chip,.chip-baris")
      .forEach(function (el) { el.classList.add("snap-geser"); });
    /* Swipe to dismiss: geser baris keranjang ke kiri = hapus. */
    document.addEventListener("pointerdown", function (e) {
      var baris = e.target.closest ? e.target.closest(".baris-sheet") : null;
      if (!baris || e.target.closest("button")) return;
      var mulaiX = e.clientX;
      function gerak(ev) {
        var dx = Math.min(0, ev.clientX - mulaiX);
        baris.style.transform = "translateX(" + dx + "px)";
        baris.style.opacity = dx < -40 ? ".55" : "1";
      }
      function lepas(ev) {
        document.removeEventListener("pointermove", gerak);
        document.removeEventListener("pointerup", lepas);
        var dx = ev.clientX - mulaiX;
        if (dx < -90) {
          var tombol = baris.querySelector(
            "[data-hapus],[data-sheet-hapus]");
          baris.style.transition = "all .22s";
          baris.style.transform = "translateX(-110%)";
          baris.style.opacity = "0";
          setTimeout(function () { if (tombol) tombol.click(); }, 230);
        } else {
          baris.style.transition = "transform .2s";
          baris.style.transform = "";
          baris.style.opacity = "1";
          setTimeout(function () { baris.style.transition = ""; }, 220);
        }
      }
      document.addEventListener("pointermove", gerak);
      document.addEventListener("pointerup", lepas);
    });
    /* Pull to refresh: tarik dari atas, lepas = muat ulang data.
       Halaman form panjang (checkout/HAKI) dikecualikan. */
    if (!/\/(checkout|haki)\/?$/.test(location.pathname)) {
      var ind = document.createElement("div");
      ind.className = "indikator-ptr";
      ind.innerHTML = "<span>↓ Tarik untuk muat ulang</span>";
      document.body.appendChild(ind);
      var awalY = null, menarik = false;
      document.addEventListener("touchstart", function (e) {
        if ((window.scrollY || 0) <= 0) {
          awalY = e.touches[0].clientY; menarik = false;
        } else awalY = null;
      }, { passive: true });
      document.addEventListener("touchmove", function (e) {
        if (awalY === null) return;
        var dy = e.touches[0].clientY - awalY;
        if (dy > 24) {
          menarik = true;
          ind.classList.add("tampil");
          ind.innerHTML = "<span>" + (dy > 90
            ? "Lepas buat muat ulang" : "↓ Tarik untuk muat ulang") +
            "</span>";
        }
      }, { passive: true });
      document.addEventListener("touchend", function (e) {
        if (awalY === null) return;
        var dy = e.changedTouches[0].clientY - awalY;
        awalY = null;
        if (menarik && dy > 90) {
          ind.innerHTML = '<span class="spinner-ptr"></span>' +
            "<span>Memuat data baru…</span>";
          setTimeout(function () { location.reload(); }, 450);
        } else ind.classList.remove("tampil");
        menarik = false;
      }, { passive: true });
    }
  })();


  /* Banner Media Promosi publik di Beranda dan Katalog */
  (function bannerMediaPublik() {
    if (!/^(\/|\/katalog\/?)$/.test(
        location.pathname.replace(/^.*toko-katalog-rajagrafindo/, "") ||
        "/")) {
      var seg = location.pathname.split("/").filter(Boolean).pop() || "";
      if (seg && seg !== "katalog" &&
          seg !== "toko-katalog-rajagrafindo") return;
    }
    if (/\/(dashboard|login|checkout|haki|cetak-buku|info-marketplace|invoice)\/?$/
        .test(location.pathname)) return;
    var wadah = document.createElement("section");
    wadah.innerHTML = '<div class="flyer-home"><div class="flyer-track" ' +
      'id="flyer-track-publik"></div></div>' +
      '<div class="flyer-dots" id="flyer-dots-publik"></div>';
    var utama = document.querySelector("main");
    if (!utama) return;
    utama.insertBefore(wadah, utama.firstChild);
    /* Kartu nama sales dulu di atas, baru banner media promosi. */
    (function pindahBannerSetelahKartu() {
      var coba = 0;
      var timerPindah = setInterval(function () {
        coba++;
        var kartu = document.querySelector(".profil-sales");
        if (kartu) {
          var bilah = document.querySelector(
            ".bilah-lengket-katalog");
          var menuSales = kartu.nextElementSibling;
          var acuan = bilah || (menuSales &&
            menuSales.classList.contains("menu-per-sales")
            ? menuSales : kartu);
          acuan.parentNode.insertBefore(wadah, acuan.nextSibling);
          clearInterval(timerPindah);
        } else if (coba > 12) clearInterval(timerPindah);
      }, 250);
    })();
    var contoh = [
      { judul: "Pengantar Ilmu Politik", teks: "Diskon 20% · Rp102.000",
        bg: "linear-gradient(120deg,#d81b8c,#7b1fa2 65%,#311b92)", icon: "📘" },
      { judul: "Buku Kuliah Lengkap", teks: "Hukum · Pendidikan · Ekonomi",
        bg: "linear-gradient(120deg,#0f766e,#115e59 60%,#042f2e)", icon: "🎓" },
      { judul: "Khadijahnomic", teks: "Best seller bulan ini",
        bg: "linear-gradient(120deg,#b45309,#92400e 60%,#451a03)", icon: "🏆" }
    ];
    var idx = 0, timer = null;
    function gambar(media) {
      var track = document.getElementById("flyer-track-publik");
      var dots = document.getElementById("flyer-dots-publik");
      if (media && media.length) {
        track.innerHTML = media.map(function (m) {
          var posisi = m.fokus === "atas" ? "center top"
            : m.fokus === "bawah" ? "center bottom" : "center";
          return '<article class="flyer-kartu" data-tautan="' +
            aman(m.tautan || "") + '"><img src="' + aman(m.url) +
            '" alt="' + aman(m.judul || "Media promosi") +
            '" style="object-position:' + posisi + '" loading="lazy">' +
            '<div class="flyer-isi"><span class="flyer-label">MEDIA PROMOSI</span>' +
            (m.judul ? "<h3>" + aman(m.judul) + "</h3>" : "") +
            (m.teks ? "<p>" + aman(m.teks) + "</p>" : "") +
            "</div></article>";
        }).join("");
      } else {
        track.innerHTML = contoh.map(function (f) {
          return '<article class="flyer-kartu" style="background:' + f.bg +
            '"><div style="position:absolute;right:16px;bottom:4px;' +
            'font-size:72px">' + f.icon + '</div><div class="flyer-isi">' +
            '<span class="flyer-label">MEDIA PROMOSI</span><h3>' +
            aman(f.judul) + "</h3><p>" + aman(f.teks) + "</p></div></article>";
        }).join("");
      }
      dots.innerHTML = Array.prototype.map.call(track.children,
        function (_, i) {
          return '<button type="button" data-dot="' + i +
            '" aria-label="Banner ' + (i + 1) + '" style="width:7px"></button>';
        }).join("");
      track.querySelectorAll("[data-tautan]").forEach(function (k) {
        k.onclick = function () {
          if (k.dataset.tautan)
            window.open(k.dataset.tautan, "_blank", "noopener");
        };
      });
      tampil(0);
      clearInterval(timer);
      timer = setInterval(function () { tampil(idx + 1); }, 3400);
    }
    function tampil(n) {
      var track = document.getElementById("flyer-track-publik");
      if (!track.children.length) return;
      idx = ((n % track.children.length) + track.children.length) %
        track.children.length;
      var w = track.children[0].offsetWidth + 12;
      track.style.transform = "translateX(" + (-idx * w) + "px)";
      document.querySelectorAll("#flyer-dots-publik button")
        .forEach(function (dot, i) {
          dot.classList.toggle("aktif", i === idx);
          dot.style.width = i === idx ? "22px" : "7px";
        });
    }
    gambar([]);
    if (window.apiToko) window.apiToko("media_publik", {})
      .then(function (d) { if (d.media && d.media.length) gambar(d.media); })
      .catch(function () { });
  })();


  /* Bilah lengket katalog: menu Katalog/Cetak/HAKI + pencarian
     menyusut dan menempel di atas saat halaman digulir. */
  (function bilahLengketKatalog() {
    if (!/\/(katalog|cetak-buku|haki)\/?$/.test(location.pathname)) return;
    var coba = 0;
    var timer = setInterval(function () {
      coba++;
      var menuSales = document.querySelector(".menu-per-sales");
      var alatCari = document.querySelector(".alat-cari");
      if (menuSales) {
        clearInterval(timer);
        var bilah = document.createElement("div");
        bilah.className = "bilah-lengket-katalog";
        /* Bilah ditaruh langsung di main agar lengketnya tidak
           terkurung kotak profil yang pendek. */
        var utama = document.querySelector("main.bungkus") ||
          menuSales.parentNode;
        var judulHalaman = utama.querySelector("h1.naik");
        var kotakProfil = document.getElementById("profil");
        if (judulHalaman) utama.insertBefore(bilah, judulHalaman);
        else if (kotakProfil && kotakProfil.parentNode === utama) {
          utama.insertBefore(bilah, kotakProfil.nextSibling);
        } else utama.appendChild(bilah);
        bilah.appendChild(menuSales);
        if (alatCari) bilah.appendChild(alatCari);
        var penahan = document.createElement("div");
        penahan.hidden = true;
        bilah.parentNode.insertBefore(penahan, bilah);
        var batasAtas = null;
        function perbaruiBilah() {
          if (batasAtas === null && !bilah.classList
              .contains("menempel")) {
            batasAtas = bilah.getBoundingClientRect().top +
              (window.scrollY || 0);
          }
          var menempel = (window.scrollY || 0) > batasAtas - 8;
          if (menempel && !bilah.classList.contains("menempel")) {
            penahan.style.height = bilah.offsetHeight + "px";
            penahan.hidden = false;
          }
          bilah.classList.toggle("menempel", menempel);
          bilah.classList.toggle("kecil", menempel);
          if (!menempel) penahan.hidden = true;
        }
        window.addEventListener("scroll", perbaruiBilah,
          { passive: true });
        window.addEventListener("resize", function () {
          if (!bilah.classList.contains("menempel")) {
            batasAtas = null;
          }
          perbaruiBilah();
        /* Klon menempel langsung di body: pasti terlihat saat
           gulir jauh, pencarian dan status tersinkron dua arah. */
        var klon = bilah.cloneNode(true);
        klon.classList.add("bilah-lengket-klon", "kecil");
        klon.removeAttribute("id");
        klon.querySelectorAll("[id]").forEach(function (el) {
          el.removeAttribute("id");
        });
        document.body.appendChild(klon);
        var cariAsli = bilah.querySelector("input");
        var statusAsli = bilah.querySelector("select");
        var cariKlon = klon.querySelector("input");
        var statusKlon = klon.querySelector("select");
        if (cariKlon && cariAsli) {
          cariKlon.addEventListener("input", function () {
            cariAsli.value = cariKlon.value;
            cariAsli.dispatchEvent(new Event("input",
              { bubbles: true }));
          });
          cariAsli.addEventListener("input", function () {
            if (cariKlon.value !== cariAsli.value) {
              cariKlon.value = cariAsli.value;
            }
          });
        }
        if (statusKlon && statusAsli) {
          statusKlon.value = statusAsli.value;
          statusKlon.addEventListener("change", function () {
            statusAsli.value = statusKlon.value;
            statusAsli.dispatchEvent(new Event("change",
              { bubbles: true }));
          });
          statusAsli.addEventListener("change", function () {
            statusKlon.value = statusAsli.value;
          });
        }
        window.addEventListener("scroll", function () {
          klon.classList.toggle("tampil",
            (window.scrollY || 0) > 700);
        }, { passive: true });
        /* Pengamat posisi bilah asli: klon tampil begitu bilah
           asli lewat ke atas layar, apa pun wadah gulirnya. */
        setInterval(function () {
          var r = bilah.getBoundingClientRect();
          klon.classList.toggle("tampil", r.bottom < 0);
        }, 400);
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(function (entri) {
            var e = entri[0];
            klon.classList.toggle("tampil",
              !e.isIntersecting &&
              e.boundingClientRect.top < 0);
          }, { threshold: 0 }).observe(bilah);
        }
        });
        perbaruiBilah();
      } else if (coba > 16) clearInterval(timer);
    }, 250);
  })();

  /* Semua tautan antarhalaman mempertahankan ?sales= aktif:
     yang sudah ada di halaman ditulis ulang sekarang, yang dibuat
     belakangan (mis. tautan invoice) diperbaiki saat diklik. */
  document.querySelectorAll("a[href]").forEach(function (a) {
    if (a.hasAttribute("data-tanpa-sales")) return;
    var href = a.getAttribute("href");
    var baru = window.tautanSales(href);
    if (baru !== href) a.setAttribute("href", baru);
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("data-tanpa-sales")) return;
    var href = a.getAttribute("href");
    var baru = window.tautanSales(href);
    if (baru !== href) a.setAttribute("href", baru);
  }, true);

  /* Foto bulat bingkai cincin emas, foto mengisi penuh + berkilau */
  window.fotoCincin = function (s) {
    return '<div class="foto-cincin"><img src="' + aman(s.foto) + '" alt="Foto ' +
      aman(s.nama) + '" referrerpolicy="no-referrer"></div>';
  };

  /* Menu per sales di bawah biodata: Katalog Buku | Cetak Buku,
     karena keduanya memakai biodata sales yang sama. Yang aktif
     menyala emas; keduanya membawa ?sales= sales ini. */
  window.menuPerSales = function (s) {
    var diCetak = /\/cetak-buku(\/|$)/.test(location.pathname);
    var diKatalog = /\/katalog(\/|$)/.test(location.pathname);
    var diHaki = /\/haki(\/|$)/.test(location.pathname);
    var q = "?sales=" + encodeURIComponent(s.slug);
    function tombol(label, href, aktif) {
      return '<a class="menu-sales-tombol' + (aktif ? " aktif" : "") +
        '" href="' + href + '"' + (aktif ? ' aria-current="page"' : "") +
        ">" + label + "</a>";
    }
    var kategori = ["Semua Kategori", "Hukum", "Pendidikan",
      "Ekonomi & Manajemen", "Agama", "Kesehatan & Kedokteran",
      "Administrasi"];
    var isiDropdown = kategori.map(function (k) {
      var href = akar + "katalog/" + q +
        (k === "Semua Kategori" ? "" :
          "&kategori=" + encodeURIComponent(k));
      return '<a href="' + href + '">' + aman(k) + "</a>";
    }).join("");
    return '<nav class="menu-per-sales" aria-label="Menu ' + aman(s.nama) + '">' +
      '<span class="menu-sales-bungkus">' +
      tombol("📚 Katalog Buku ▾", akar + "katalog/" + q, diKatalog)
        .replace('class="menu-sales-tombol', 'data-dropdown-katalog class="menu-sales-tombol') +
      '<span class="dropdown-kategori" hidden>' + isiDropdown +
      "</span></span>" +
      tombol("🖨️ Cetak Buku", akar + "cetak-buku/" + q, diCetak) +
      tombol("⚖️ HAKI", akar + "haki/" + q, diHaki) +
      "</nav>";
  };

  /* Kartu profil/biodata sales putih-emas (katalog & cetak buku),
     diikuti menu per sales di bawahnya.
     opsi.judul: "h1" (katalog) atau "h2" (cetak buku).
     opsi.teksWa / opsi.tautanWa: tombol WhatsApp. */
  window.kartuProfilSales = function (s, opsi) {
    opsi = opsi || {};
    var tag = opsi.judul === "h2" ? "h2" : "h1";
    var wa = opsi.tautanWa || ("https://wa.me/" + s.whatsapp);
    var teksWa = opsi.teksWa || "Hubungi";
    return '<section class="profil-sales" aria-label="Profil ' + aman(s.nama) + '">' +
      '<div class="kolom-foto-profil">' + window.fotoCincin(s) +
      '<a class="tombol-wa" target="_blank" rel="noopener" href="' + aman(wa) + '">' +
      aman(teksWa) + "</a></div>" +
      '<div class="isi-profil"><div class="dilayani">Dilayani oleh</div>' +
      "<" + tag + ">" + aman(s.nama) + "</" + tag + ">" +
      '<div class="jabatan">' + aman(s.jabatan) +
      " &bull; " + aman(s.wilayah) +
      " &bull; PT RajaGrafindo Persada</div>" +
      (s.bio ? '<p class="bio">' + aman(s.bio) + "</p>" : "") +
      "</div></section>" +
      window.menuPerSales(s);
  };

  /* Kartu naik berurutan + garis emas tergambar saat digulir
     ke layar (stagger dummy). Tanpa batas waktu "tampilkan
     semua": yang di bawah lipatan baru beranimasi saat benar-
     benar digulir, bukan habis diam-diam 1,6 detik setelah
     halaman dibuka. Cadangan hanya bila IntersectionObserver
     tidak ada / kurangi-gerak: semua langsung tampil. */
  var kurangiGerak = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!kurangiGerak) document.documentElement.classList.add("anim-siap");
  var pengamatMuncul = null;
  function tandaiSelesai(el) {
    /* Buang delay stagger setelah masuk supaya hover merespons
       seketika; jaga-jaga bila transitionend tidak terpicu. */
    var selesai = function () { el.classList.add("selesai"); };
    el.addEventListener("transitionend", function h(e) {
      if (e.propertyName === "transform") {
        el.removeEventListener("transitionend", h); selesai();
      }
    });
    setTimeout(selesai, 2200);
  }
  window.amatiMuncul = function (lingkup) {
    var els = (lingkup || document)
      .querySelectorAll(".geser-naik:not(.tampil),.garis-scroll:not(.tampil)");
    if (!els.length) return;
    if (kurangiGerak || !("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("tampil", "selesai");
      });
      return;
    }
    if (!pengamatMuncul) {
      pengamatMuncul = new IntersectionObserver(function (entri) {
        entri.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("tampil");
            tandaiSelesai(e.target);
            pengamatMuncul.unobserve(e.target);
          }
        });
      }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    }
    els.forEach(function (el) { pengamatMuncul.observe(el); });
  };
  window.amatiMuncul(document);

  /* Tombol panah ke atas melayang (semua halaman): muncul
     setelah gulir ke bawah, satu klik halus kembali ke atas.
     Posisinya di atas keranjang melayang, tidak menutupinya. */
  var tombolAtas = document.createElement("button");
  tombolAtas.type = "button";
  tombolAtas.className = "tombol-ke-atas";
  tombolAtas.setAttribute("aria-label", "Kembali ke atas");
  tombolAtas.title = "Kembali ke atas";
  tombolAtas.innerHTML = '<span aria-hidden="true">\u2191</span>';
  tombolAtas.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: kurangiGerak ? "auto" : "smooth" });
  });
  document.body.appendChild(tombolAtas);
  var gulirTerjadwal = false;
  function perbaruiTombolAtas() {
    gulirTerjadwal = false;
    var adaKeranjang = !!document.querySelector(".keranjang-melayang");
    tombolAtas.classList.toggle("di-atas-keranjang", adaKeranjang);
    tombolAtas.classList.toggle("tampil", window.scrollY > 500);
  }
  window.addEventListener("scroll", function () {
    if (!gulirTerjadwal) {
      gulirTerjadwal = true;
      requestAnimationFrame(perbaruiTombolAtas);
    }
  }, { passive: true });
  perbaruiTombolAtas();
  /* Sentuh/klik sampul buku: gambar membesar (lightbox) dengan
     judul, penulis, harga, dan tombol keranjang. */
  window.bukaBukuBesar = function (b, saatTambah) {
    var lama = document.getElementById("overlay-buku-besar");
    if (lama) lama.remove();
    var ov = document.createElement("div");
    ov.id = "overlay-buku-besar";
    ov.innerHTML =
      '<div class="kotak-buku-besar" role="dialog" aria-modal="true">' +
      (b.foto ? '<img src="' + aman(b.foto) + '" alt="Sampul ' +
        aman(b.judul) + '" referrerpolicy="no-referrer">' : "") +
      "<strong>" + aman(b.judul || "-") + "</strong>" +
      (b.penulis ? "<span>" + aman(b.penulis) + "</span>" : "") +
      (b.label === "Pre-Order" ? "<span>Pre-Order</span>" : "") +
      '<span class="harga">' + rupiah(b.harga) + "</span>" +
      '<button class="tombol tombol-utama tombol-besar" id="btn-besar-keranjang" type="button">+ Keranjang</button>' +
      '<button class="tombol tombol-besar" id="btn-besar-tutup" type="button">✕ Tutup</button></div>';
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    function tutup() {
      ov.remove();
      document.body.style.overflow = "";
    }
    ov.addEventListener("click", function (e) {
      if (e.target === ov) tutup();
    });
    document.getElementById("btn-besar-tutup").onclick = tutup;
    document.getElementById("btn-besar-keranjang").onclick = function () {
      if (saatTambah) saatTambah(b);
      tutup();
    };
  };

})();

  /* Magnetic button + tilt card + dropdown kategori.
     Hanya pointer halus (mouse/pen) agar guliran HP tidak terganggu. */
  document.addEventListener("click", function (e) {
    var tombol = e.target.closest("[data-dropdown-katalog]");
    document.querySelectorAll(".dropdown-kategori").forEach(function (d) {
      if (!tombol || d !== tombol.parentElement.querySelector(".dropdown-kategori")) {
        d.hidden = true;
      }
    });
    if (tombol) {
      e.preventDefault();
      var dd = tombol.parentElement.querySelector(".dropdown-kategori");
      /* Klik pertama: pilih semua menu/kategori, dropdown belum
         keluar. Klik lagi saat sudah semua: pilihan kategori keluar. */
      var diKatalog = /\/katalog\/?$/.test(location.pathname);
      var adaKategori = new URLSearchParams(location.search)
        .get("kategori");
      var kolomCari = document.getElementById("cari");
      var statusBuku = document.getElementById("status");
      var adaSaringan = adaKategori ||
        (kolomCari && kolomCari.value.trim()) ||
        (statusBuku && statusBuku.value !== "Semua");
      if (!diKatalog) {
        location.href = tombol.getAttribute("href");
        return;
      }
      if (adaSaringan && dd.hidden) {
        if (adaKategori) {
          location.href = tombol.getAttribute("href");
          return;
        }
        if (kolomCari) {
          kolomCari.value = "";
          kolomCari.dispatchEvent(new Event("input",
            { bubbles: true }));
        }
        if (statusBuku && statusBuku.value !== "Semua") {
          statusBuku.value = "Semua";
          statusBuku.dispatchEvent(new Event("change",
            { bubbles: true }));
        }
        dd.hidden = true;
        return;
      }
      dd.hidden = !dd.hidden;
      if (!dd.hidden && !dd.dataset.semua && window.apiToko) {
        dd.dataset.semua = "memuat";
        var dasar = tombol.getAttribute("href");
        fetch((window.KONFIG_TOKO||{}).backendUrl+"?aksi=kategori")
          .then(function(r){return r.json();}).then(function (d) {
          var daftar = (d && d.kategori) || [];
          if (!daftar.length) return;
          dd.innerHTML = '<a href="' + dasar + '">Semua Kategori</a>' +
            daftar.map(function (k) {
              return '<a href="' + dasar + "&kategori=" +
                encodeURIComponent(k.nama) + '">' +
                k.nama.replace(/&/g, "&amp;").replace(/</g, "&lt;") +
                ' <small>(' + k.jumlah + ")</small></a>";
            }).join("");
          dd.dataset.semua = "selesai";
        }).catch(function () { delete dd.dataset.semua; });
      }
    }
  });
  if (window.matchMedia("(pointer:fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("pointermove", function (e) {
      var mag = e.target.closest(".tombol-utama,.tombol-besar");
      document.querySelectorAll(".tombol-utama,.tombol-besar").forEach(
        function (b) { if (b !== mag) b.style.transform = ""; });
      if (mag) {
        var r = mag.getBoundingClientRect();
        mag.style.transform = "translate(" +
          ((e.clientX - (r.left + r.width / 2)) * .12) + "px," +
          ((e.clientY - (r.top + r.height / 2)) * .18) + "px)";
      }
      var kartu = e.target.closest(".buku,.info-orang");
      document.querySelectorAll(".buku,.info-orang").forEach(function (k) {
        if (k !== kartu) k.style.transform = "";
      });
      if (kartu) {
        var kr = kartu.getBoundingClientRect();
        var x = (e.clientX - kr.left) / kr.width - .5;
        var y = (e.clientY - kr.top) / kr.height - .5;
        kartu.style.transform = "perspective(800px) rotateY(" + (x * 8) +
          "deg) rotateX(" + (-y * 8) + "deg) translateY(-4px)";
      }
    });
  }

  /* Hide-on-scroll header: gulir ke bawah menu sembunyi,
     gulir ke atas menu muncul lagi (dummy disetujui Aji). */
  (function () {
    var terakhir = window.scrollY;
    window.addEventListener("scroll", function () {
      var menu = document.querySelector(".menu");
      if (!menu) return;
      var y = window.scrollY;
      if (y > 120 && y > terakhir + 4) menu.classList.add("sembunyi-scroll");
      else if (y < terakhir - 4 || y <= 120) menu.classList.remove("sembunyi-scroll");
      terakhir = y;
    }, { passive: true });
  })();

  /* Morphing loading bulat untuk tombol simpan/kirim utama:
     menyempit jadi spinner bulat, lalu melebar hijau berhasil. */
  document.addEventListener("click", function (e) {
    var ids = ["btn-pesan", "btn-kirim-haki", "btn-simpan-pos",
      "btn-buat-promo", "btn-simpan-absensi", "btn-wa-absensi",
      "btn-simpan-scan", "btn-scan-manual", "btn-bagikan-pdf-sample",
      "btn-login", "btn-otp", "btn-simpan-opname","btn-simpan-opname-scan",
      "btn-simpan-pinjaman","btn-simpan-pinjaman-scan"];
    var b = e.target.closest("button");
    if (!b || ids.indexOf(b.id) === -1 || b.dataset.morphing) return;
    b.dataset.morphing = "1";
    var asli = b.innerHTML, lebar = b.offsetWidth;
    b.classList.add("tombol-morphing");
    b.style.width = lebar + "px";
    b.style.marginInline = "auto";
    b.style.display = "grid";
    b.style.placeItems = "center";
    requestAnimationFrame(function () {
      b.style.width = "58px";
      b.innerHTML = '<span class="putar-bulat"></span>';
    });
    setTimeout(function () {
      b.style.width = lebar + "px";
      b.style.background = "linear-gradient(135deg,#2fa84f,#1e7a34)";
      b.textContent = "✓ Berhasil";
      setTimeout(function () {
        b.innerHTML = asli;
        b.style.width = ""; b.style.background = "";
        b.style.marginInline = ""; b.style.display = "";
        b.style.placeItems = "";
        delete b.dataset.morphing;
      }, 1500);
    }, 2200);
  }, true);

  /* Floating label: semua kolom berlabel di semua halaman,
     termasuk kolom yang muncul belakangan (HAKI/dashboard). */
  function jadikanFloatingLabel(akar) {
    (akar || document).querySelectorAll("label").forEach(function (label) {
      if (label.classList.contains("floating-label")) return;
      var kolom = label.querySelector(
        "input:not([type=radio]):not([type=checkbox]):not([type=file])" +
        ":not([type=hidden]),textarea,select");
      if (!kolom) return;
      var teks = "";
      label.childNodes.forEach(function (n) {
        if (n.nodeType === 3) teks += n.textContent;
      });
      teks = teks.trim().replace(/\s+/g, " ");
      if (!teks) return;
      label.childNodes.forEach(function (n) {
        if (n.nodeType === 3) n.textContent = "";
      });
      var span = document.createElement("span");
      span.className = "label-ambang";
      span.textContent = teks;
      label.appendChild(span);
      label.classList.add("floating-label");
      if (kolom.tagName === "SELECT" || kolom.type === "date" ||
          kolom.type === "month" || kolom.type === "time") {
        label.classList.add("selalu-ambang");
      } else if (!kolom.placeholder) {
        kolom.placeholder = " ";
      } else {
        kolom.title = kolom.placeholder;
        kolom.placeholder = " ";
      }
    });
  }
  jadikanFloatingLabel(document);
  new MutationObserver(function (mutasi) {
    mutasi.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1) jadikanFloatingLabel(n);
      });
    });
  }).observe(document.body, { childList: true, subtree: true });

