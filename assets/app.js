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
        localStorage.getItem("sales_rgp") ||
        sessionStorage.getItem("pengguna_rgp") ||
        localStorage.getItem("pengguna_rgp") || "";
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
    var tautan = [
      ["Beranda", akar, true],
      ["Info Marketplace", akar + "info-marketplace/"],
      ["Login / Dashboard", akar + (sudahLogin ? "dashboard/" : "login/")]
    ].map(function (t) {
      return [t[0], t[2] ? t[1] : window.tautanSales(t[1]), t[2]];
    });
    var sini = location.pathname;
    menu.innerHTML = '<div class="menu"><div class="menu-dalam">' +
      '<a class="merek" data-tanpa-sales href="' + akar + '">Rajagrafindo <span>Persada</span></a><nav>' +
      tautan.map(function (t) {
        var jalurSini = sini.replace(/\/$/, "");
        var aktif = jalurSini ===
          new URL(t[1], location.href).pathname.replace(/\/$/, "") ||
          (t[0] === "Login / Dashboard" &&
            /\/(login|dashboard)$/.test(jalurSini));
        var label = t[0] === "Login / Dashboard"
          ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" ' +
            'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" ' +
            'stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>' +
            '<path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>'
          : t[0];
        return '<a href="' + t[1] + '"' + (t[2] ? " data-tanpa-sales" : "") +
          (t[0] === "Login / Dashboard"
            ? ' title="Login / Dashboard" aria-label="Login / Dashboard"' : "") +
          (aktif ? ' class="aktif"' : "") + ">" + label + "</a>";
      }).join("") +
      (sudahLogin
        ? '<button type="button" id="ikon-keluar-menu" title="Keluar" ' +
          'aria-label="Keluar" style="border:0;background:none;cursor:pointer;' +
          'color:inherit;padding:9px 10px;border-radius:999px">' +
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" ' +
          'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" ' +
          'stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>' +
          '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg></button>'
        : "") +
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
    var ikonKeluar = document.getElementById("ikon-keluar-menu");
    if (ikonKeluar) ikonKeluar.onclick = function () {
      try { sessionStorage.removeItem("token_rgp"); } catch (e) { }
      location.href = window.tautanSales(akar + "login/");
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
  /* Tanda sales aktif di semua halaman pembeli: pembeli selalu
     tahu web ini sedang dibuka atas nama sales siapa, walau
     pindah halaman. Klik tanda -> katalog sales itu. */
  (function tandaSalesAktif() {
    if (/\/(dashboard|login)\/?$/.test(location.pathname)) return;
    var sales = window.salesAktif();
    if (!sales) return;
    var a = document.createElement("a");
    a.className = "tanda-sales-aktif";
    a.href = window.tautanSales(akar + "katalog/");
    a.setAttribute("aria-label",
      "Web dibuka atas nama " + sales.nama + ", buka katalognya");
    a.innerHTML = (sales.foto
      ? '<img src="' + aman(sales.foto) + '" alt="" ' +
        'referrerpolicy="no-referrer">'
      : "") +
      '<span><span class="kecil">Dibuka atas nama</span>' +
      '<span class="nama">' + aman(sales.nama) + "</span></span>" +
      '<span class="titik" aria-hidden="true"></span>';
    document.body.appendChild(a);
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
    var teksWa = opsi.teksWa || ("Chat WhatsApp " + s.nama);
    return '<section class="profil-sales" aria-label="Profil ' + aman(s.nama) + '">' +
      window.fotoCincin(s) +
      '<div class="isi-profil"><div class="dilayani">Dilayani oleh</div>' +
      "<" + tag + ">" + aman(s.nama) + "</" + tag + ">" +
      '<div class="jabatan">' + aman(s.jabatan) +
      " &bull; " + aman(s.wilayah) +
      " &bull; PT RajaGrafindo Persada</div>" +
      (s.bio ? '<p class="bio">' + aman(s.bio) + "</p>" : "") +
      '<a class="tombol-wa" target="_blank" rel="noopener" href="' + aman(wa) + '">' +
      aman(teksWa) + "</a></div></section>" +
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
      "btn-login", "btn-otp"];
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

  /* Perpindahan halaman lembut: halaman memudar keluar sebelum
     pindah, halaman tujuan memudar masuk. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    document.body.classList.add("halaman-pergi");
    setTimeout(function () { location.href = a.href; }, 220);
  });
