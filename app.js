// =========================================================================
// KONFIGURASI FIREBASE — Ganti dengan firebaseConfig dari Firebase Console
// Project: katalog-ps-sulang / percetakan-sulang.web.app
// =========================================================================
const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY",
  authDomain: "katalog-ps-sulang.firebaseapp.com",
  databaseURL: "https://katalog-ps-sulang-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "katalog-ps-sulang",
  storageBucket: "katalog-ps-sulang.appspot.com",
  messagingSenderId: "GANTI_DENGAN_SENDER_ID",
  appId: "GANTI_DENGAN_APP_ID"
};

// PIN Admin default (bisa diubah sesuai kebutuhan)
const ADMIN_PIN = "123456";

let db = null;
try {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  db = firebase.database();
} catch (err) {
  console.warn("Firebase belum dikonfigurasi dengan kredensial asli:", err);
}

// =========================================================================
// HELPER
// =========================================================================
function formatRp(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function showStatusBanner(msg) {
  const el = document.getElementById("firebase-status");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}

// =========================================================================
// DETEKSI HALAMAN (TAMU VS ADMIN)
// =========================================================================
document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (document.getElementById("admin-login-screen")) {
    initAdminPage();
  } else {
    initGuestPage();
  }
});

// =========================================================================
// LOGIKA HALAMAN TAMU (index.html)
// =========================================================================
function initGuestPage() {
  let allProducts = [];
  let activeCategory = "all";
  let cart = [];
  let promoSlides = [];
  let promoEffect = "fade";
  let promoDuration = 4;
  let promoIndex = 0;
  let promoTimer = null;

  const fallbackPromos = [
    { image: "", caption: "Promo Cetak Spanduk, Kalender & Banner — P.S Percetakan Sulang" }
  ];

  const fallbackProducts = [
    { id: "sample-1", name: "Print A3+ Art Paper 150", category: "Print A3Plus", price: 5000, desc: "Cetak warna tajam 1 sisi / 2 sisi", image: "" },
    { id: "sample-2", name: "Spanduk Flexy 280gr", category: "Digital Outdoor", price: 25000, desc: "Harga per meter, tahan cuaca", image: "" },
    { id: "sample-3", name: "Stempel Flash Bulat", category: "Stempel", price: 45000, desc: "Tersedia 1–4 warna", image: "" }
  ];

  function renderPromoSlider() {
    const track = document.getElementById("promo-slider-track");
    const dots = document.getElementById("promo-dots");
    const captionEl = document.getElementById("promo-caption-text");
    if (!track) return;

    track.innerHTML = "";
    dots.innerHTML = "";
    const list = promoSlides.length ? promoSlides : fallbackPromos;

    list.forEach((item, idx) => {
      const el = item.image ? document.createElement("img") : document.createElement("div");
      if (item.image) {
        el.src = item.image;
        el.alt = item.caption || "Promo";
      } else {
        el.className = "bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 flex items-center justify-center text-white/30 font-extrabold text-xl sm:text-3xl tracking-wider";
        el.textContent = "P.S PERCETAKAN SULANG";
      }
      el.classList.add("promo-slide", `fx-${promoEffect}`);
      if (idx === promoIndex % list.length) el.classList.add("active");
      track.appendChild(el);

      const dot = document.createElement("button");
      dot.className = `w-2.5 h-2.5 rounded-full transition ${idx === promoIndex % list.length ? "bg-orange-500 scale-110" : "bg-white/50"}`;
      dot.onclick = () => { promoIndex = idx; updatePromoActive(list); };
      dots.appendChild(dot);
    });

    captionEl.textContent = list[promoIndex % list.length]?.caption || "";
    if (promoTimer) clearInterval(promoTimer);
    if (list.length > 1) {
      promoTimer = setInterval(() => {
        promoIndex = (promoIndex + 1) % list.length;
        updatePromoActive(list);
      }, Math.max(2, promoDuration) * 1000);
    }
  }

  function updatePromoActive(list) {
    const slides = document.querySelectorAll(".promo-slide");
    const dots = document.querySelectorAll("#promo-dots button");
    const captionEl = document.getElementById("promo-caption-text");
    slides.forEach((s, i) => {
      s.classList.remove("active");
      void s.offsetWidth;
      if (i === promoIndex) s.classList.add("active");
    });
    dots.forEach((d, i) => {
      d.className = `w-2.5 h-2.5 rounded-full transition ${i === promoIndex ? "bg-orange-500 scale-110" : "bg-white/50"}`;
    });
    captionEl.textContent = list[promoIndex]?.caption || "";
  }

  function renderProducts() {
    const grid = document.getElementById("product-grid");
    const empty = document.getElementById("empty-state");
    const keyword = (document.getElementById("search-input")?.value || "").toLowerCase();

    const source = allProducts.length ? allProducts : fallbackProducts;
    const filtered = source.filter(p => {
      const matchCat = activeCategory === "all" || p.category === activeCategory;
      const matchKey = !keyword || (p.name || "").toLowerCase().includes(keyword) || (p.desc || "").toLowerCase().includes(keyword);
      return matchCat && matchKey;
    });

    grid.innerHTML = "";
    if (!filtered.length) {
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");

    filtered.forEach(p => {
      const card = document.createElement("div");
      card.className = "bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col";
      card.innerHTML = `
        <div class="h-36 bg-slate-100 flex items-center justify-center overflow-hidden">
          ${p.image ? `<img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" />` : `<span class="text-xs font-bold text-slate-400">P.S Sulang</span>`}
        </div>
        <div class="p-3.5 flex-1 flex flex-col justify-between gap-2">
          <div>
            <span class="inline-block text-[10px] font-bold bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full mb-1">${p.category || "Umum"}</span>
            <h3 class="text-sm font-bold text-slate-800 line-clamp-2">${p.name || "Produk"}</h3>
            <p class="text-[11px] text-slate-500 line-clamp-2 mt-0.5">${p.desc || ""}</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-slate-100">
            <span class="text-sm font-extrabold text-orange-600">${formatRp(p.price)}</span>
            <button data-add-id="${p.id}" class="bg-blue-900 hover:bg-blue-950 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition">+ Pesan</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll("[data-add-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = source.find(x => String(x.id) === String(btn.dataset.addId));
        if (item) addToCart(item);
      });
    });
  }

  function addToCart(product) {
    const existing = cart.find(c => c.id === product.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: product.id, name: product.name, price: Number(product.price || 0), qty: 1 });
    updateCartUI();
  }

  function updateCartUI() {
    document.getElementById("cart-count").textContent = cart.reduce((s, c) => s + c.qty, 0);
    const itemsEl = document.getElementById("cart-items");
    const totalEl = document.getElementById("cart-total");

    if (!cart.length) {
      itemsEl.innerHTML = `<p class="text-center text-slate-400 text-xs py-6">Keranjang masih kosong.</p>`;
      totalEl.textContent = "Rp 0";
      return;
    }

    let total = 0;
    itemsEl.innerHTML = "";
    cart.forEach((c, idx) => {
      total += c.price * c.qty;
      const row = document.createElement("div");
      row.className = "flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5";
      row.innerHTML = `
        <div class="min-w-0">
          <p class="font-bold text-xs truncate">${c.name}</p>
          <p class="text-[11px] text-orange-600 font-semibold">${formatRp(c.price)} x ${c.qty}</p>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button data-dec="${idx}" class="w-6 h-6 rounded bg-slate-200 text-xs font-bold">-</button>
          <button data-inc="${idx}" class="w-6 h-6 rounded bg-slate-200 text-xs font-bold">+</button>
        </div>
      `;
      itemsEl.appendChild(row);
    });

    totalEl.textContent = formatRp(total);
    itemsEl.querySelectorAll("[data-inc]").forEach(b => { b.onclick = () => { cart[b.dataset.inc].qty += 1; updateCartUI(); }; });
    itemsEl.querySelectorAll("[data-dec]").forEach(b => {
      b.onclick = () => {
        cart[b.dataset.dec].qty -= 1;
        if (cart[b.dataset.dec].qty <= 0) cart.splice(b.dataset.dec, 1);
        updateCartUI();
      };
    });
  }

  async function submitOrder() {
    if (!cart.length) return alert("Keranjang masih kosong.");
    const name = document.getElementById("cust-name").value.trim();
    const wa = document.getElementById("cust-wa").value.trim();
    const note = document.getElementById("cust-note").value.trim();
    if (!name || !wa) return alert("Mohon isi Nama dan No. WhatsApp.");

    const orderData = {
      customerName: name,
      whatsapp: wa,
      note,
      items: cart,
      total: cart.reduce((s, c) => s + c.price * c.qty, 0),
      status: "Baru",
      createdAt: Date.now()
    };

    try {
      if (db) await db.ref("orders").push(orderData);
      alert("Pesanan berhasil dikirim! Kami akan segera menghubungi Anda.");
      cart = [];
      updateCartUI();
      document.getElementById("cart-modal").classList.add("hidden");
      document.getElementById("cart-modal").classList.remove("flex");
    } catch (err) {
      alert("Gagal mengirim pesanan ke Firebase: " + err.message);
    }
  }

  // Event listeners
  document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderProducts();
    });
  });

  document.getElementById("search-input").addEventListener("input", renderProducts);
  const cartModal = document.getElementById("cart-modal");
  document.getElementById("cart-btn").onclick = () => { cartModal.classList.remove("hidden"); cartModal.classList.add("flex"); };
  document.getElementById("close-cart-btn").onclick = () => { cartModal.classList.add("hidden"); cartModal.classList.remove("flex"); };
  document.getElementById("submit-order-btn").onclick = submitOrder;

  const popup = document.getElementById("welcome-popup");
  const closePopup = () => { popup.classList.add("hidden"); popup.classList.remove("flex"); };
  document.getElementById("close-popup-btn").onclick = closePopup;
  document.getElementById("popup-ok-btn").onclick = closePopup;

  updateCartUI();

  if (!db || firebaseConfig.apiKey.includes("GANTI_DENGAN")) {
    showStatusBanner("Mode pratinjau lokal: lengkapi firebaseConfig di app.js untuk sinkronisasi Realtime Database.");
    renderPromoSlider();
    renderProducts();
    return;
  }

  db.ref("promo").on("value", snap => {
    const val = snap.val();
    if (val) {
      promoEffect = val.effect || "fade";
      promoDuration = Number(val.duration || 4);
      promoSlides = val.slides ? (Array.isArray(val.slides) ? val.slides : Object.values(val.slides)) : [];
    }
    renderPromoSlider();
  }, err => showStatusBanner("Gagal memuat promo: " + err.message));

  db.ref("products").on("value", snap => {
    const val = snap.val();
    allProducts = val ? Object.entries(val).map(([id, data]) => ({ id, ...data })) : [];
    renderProducts();
  }, err => showStatusBanner("Gagal memuat produk: " + err.message));

  db.ref("popup").once("value", snap => {
    const val = snap.val();
    if (val && val.enabled) {
      document.getElementById("popup-title").textContent = val.title || "Promo Spesial";
      document.getElementById("popup-desc").textContent = val.desc || "";
      const img = document.getElementById("popup-img");
      if (val.image) { img.src = val.image; img.classList.remove("hidden"); }
      popup.classList.remove("hidden");
      popup.classList.add("flex");
    }
  });
}

// =========================================================================
// LOGIKA HALAMAN ADMIN (admin.html)
// =========================================================================
function initAdminPage() {
  const loginScreen = document.getElementById("admin-login-screen");
  const pinInput = document.getElementById("admin-pin-input");
  const loginErr = document.getElementById("login-error");

  function checkLogin() {
    if (sessionStorage.getItem("ps_admin_auth") === "1") {
      loginScreen.classList.add("hidden");
      loadAdminData();
    }
  }

  document.getElementById("admin-login-btn").onclick = () => {
    if (pinInput.value.trim() === ADMIN_PIN) {
      sessionStorage.setItem("ps_admin_auth", "1");
      loginErr.classList.add("hidden");
      loginScreen.classList.add("hidden");
      loadAdminData();
    } else {
      loginErr.classList.remove("hidden");
    }
  };
  pinInput.addEventListener("keydown", e => { if (e.key === "Enter") document.getElementById("admin-login-btn").click(); });

  document.getElementById("admin-logout-btn").onclick = () => {
    sessionStorage.removeItem("ps_admin_auth");
    location.reload();
  };

  // Tab switcher
  document.querySelectorAll(".admin-tab").forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach(p => p.classList.add("hidden"));
      tab.classList.add("active");
      document.getElementById(`tab-${tab.dataset.tab}`).classList.remove("hidden");
    };
  });

  // Reset form produk
  function resetProdForm() {
    document.getElementById("prod-id").value = "";
    document.getElementById("prod-name").value = "";
    document.getElementById("prod-price").value = "";
    document.getElementById("prod-desc").value = "";
    document.getElementById("prod-image").value = "";
    document.getElementById("form-prod-title").textContent = "Tambah Produk Baru";
  }
  document.getElementById("reset-prod-btn").onclick = resetProdForm;

  // Simpan produk
  document.getElementById("save-prod-btn").onclick = async () => {
    if (!db) return alert("Firebase belum dikonfigurasi.");
    const id = document.getElementById("prod-id").value;
    const data = {
      name: document.getElementById("prod-name").value.trim(),
      category: document.getElementById("prod-category").value,
      price: Number(document.getElementById("prod-price").value || 0),
      desc: document.getElementById("prod-desc").value.trim(),
      image: document.getElementById("prod-image").value.trim()
    };
    if (!data.name) return alert("Nama produk wajib diisi.");
    try {
      if (id) await db.ref(`products/${id}`).update(data);
      else await db.ref("products").push(data);
      resetProdForm();
      alert("Produk berhasil disimpan!");
    } catch (err) {
      alert("Gagal menyimpan produk: " + err.message);
    }
  };

  // Pengaturan slider
  document.getElementById("save-promo-settings-btn").onclick = async () => {
    if (!db) return alert("Firebase belum dikonfigurasi.");
    try {
      await db.ref("promo").update({
        effect: document.getElementById("promo-effect-select").value,
        duration: Number(document.getElementById("promo-duration-input").value || 4)
      });
      alert("Pengaturan slider disimpan!");
    } catch (err) {
      alert("Gagal menyimpan: " + err.message);
    }
  };

  document.getElementById("add-slide-btn").onclick = async () => {
    if (!db) return alert("Firebase belum dikonfigurasi.");
    const caption = document.getElementById("slide-caption").value.trim();
    const image = document.getElementById("slide-image").value.trim();
    if (!caption && !image) return alert("Isi caption atau URL gambar.");
    try {
      await db.ref("promo/slides").push({ caption, image });
      document.getElementById("slide-caption").value = "";
      document.getElementById("slide-image").value = "";
    } catch (err) {
      alert("Gagal menambah slide: " + err.message);
    }
  };

  // Simpan pop-up
  document.getElementById("save-popup-btn").onclick = async () => {
    if (!db) return alert("Firebase belum dikonfigurasi.");
    try {
      await db.ref("popup").set({
        enabled: document.getElementById("popup-enabled").checked,
        title: document.getElementById("popup-title-input").value.trim(),
        desc: document.getElementById("popup-desc-input").value.trim(),
        image: document.getElementById("popup-image-input").value.trim()
      });
      alert("Pengaturan pop-up disimpan!");
    } catch (err) {
      alert("Gagal menyimpan pop-up: " + err.message);
    }
  };

  function loadAdminData() {
    if (!db || firebaseConfig.apiKey.includes("GANTI_DENGAN")) return;

    // Produk
    db.ref("products").on("value", snap => {
      const val = snap.val() || {};
      const entries = Object.entries(val);
      document.getElementById("admin-prod-count").textContent = entries.length;
      const list = document.getElementById("admin-prod-list");
      list.innerHTML = entries.length ? "" : `<p class="text-xs text-slate-400">Belum ada produk.</p>`;
      entries.forEach(([id, p]) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50";
        row.innerHTML = `
          <div class="min-w-0">
            <span class="text-[10px] font-bold bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full">${p.category || "-"}</span>
            <p class="font-bold text-sm truncate mt-1">${p.name || ""}</p>
            <p class="text-xs text-orange-600 font-bold">${formatRp(p.price)}</p>
          </div>
          <div class="flex gap-1.5 shrink-0">
            <button data-edit="${id}" class="px-2.5 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-bold">Edit</button>
            <button data-del="${id}" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold">Hapus</button>
          </div>
        `;
        list.appendChild(row);
      });
      list.querySelectorAll("[data-edit]").forEach(btn => {
        btn.onclick = () => {
          const id = btn.dataset.edit;
          const p = val[id];
          document.getElementById("prod-id").value = id;
          document.getElementById("prod-name").value = p.name || "";
          document.getElementById("prod-category").value = p.category || "Print A3Plus";
          document.getElementById("prod-price").value = p.price || 0;
          document.getElementById("prod-desc").value = p.desc || "";
          document.getElementById("prod-image").value = p.image || "";
          document.getElementById("form-prod-title").textContent = "Edit Produk";
        };
      });
      list.querySelectorAll("[data-del]").forEach(btn => {
        btn.onclick = () => {
          if (confirm("Hapus produk ini?")) db.ref(`products/${btn.dataset.del}`).remove();
        };
      });
    });

    // Promo
    db.ref("promo").on("value", snap => {
      const val = snap.val() || {};
      if (val.effect) document.getElementById("promo-effect-select").value = val.effect;
      if (val.duration) document.getElementById("promo-duration-input").value = val.duration;
      const slides = Object.entries(val.slides || {});
      const list = document.getElementById("admin-slide-list");
      list.innerHTML = slides.length ? "" : `<p class="text-xs text-slate-400">Belum ada slide promo.</p>`;
      slides.forEach(([id, s]) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50";
        row.innerHTML = `
          <div class="min-w-0">
            <p class="font-bold text-xs truncate">${s.caption || "(Tanpa Caption)"}</p>
            <p class="text-[10px] text-slate-500 truncate">${s.image || "(Background gradasi)"}</p>
          </div>
          <button data-del-slide="${id}" class="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold shrink-0">Hapus</button>
        `;
        list.appendChild(row);
      });
      list.querySelectorAll("[data-del-slide]").forEach(btn => {
        btn.onclick = () => db.ref(`promo/slides/${btn.dataset.delSlide}`).remove();
      });
    });

    // Pop-up
    db.ref("popup").once("value", snap => {
      const val = snap.val() || {};
      document.getElementById("popup-enabled").checked = !!val.enabled;
      document.getElementById("popup-title-input").value = val.title || "";
      document.getElementById("popup-desc-input").value = val.desc || "";
      document.getElementById("popup-image-input").value = val.image || "";
    });

    // Pesanan
    db.ref("orders").on("value", snap => {
      const val = snap.val() || {};
      const entries = Object.entries(val).reverse();
      document.getElementById("admin-order-count").textContent = entries.length;
      const list = document.getElementById("admin-order-list");
      list.innerHTML = entries.length ? "" : `<p class="text-xs text-slate-400">Belum ada pesanan masuk.</p>`;
      entries.forEach(([id, o]) => {
        const itemsText = (o.items || []).map(i => `${i.name} (${i.qty}x)`).join(", ");
        const row = document.createElement("div");
        row.className = "p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1";
        row.innerHTML = `
          <div class="flex items-center justify-between">
            <p class="font-bold text-sm text-blue-950">${o.customerName || "-"} (${o.whatsapp || "-"})</p>
            <span class="text-xs font-extrabold text-orange-600">${formatRp(o.total)}</span>
          </div>
          <p class="text-xs text-slate-600">${itemsText}</p>
          ${o.note ? `<p class="text-[11px] text-slate-500 italic">Catatan: ${o.note}</p>` : ""}
          <div class="flex justify-end pt-1">
            <button data-del-order="${id}" class="text-[11px] text-rose-600 font-bold hover:underline">Hapus Pesanan</button>
          </div>
        `;
        list.appendChild(row);
      });
      list.querySelectorAll("[data-del-order]").forEach(btn => {
        btn.onclick = () => {
          if (confirm("Hapus pesanan ini?")) db.ref(`orders/${btn.dataset.delOrder}`).remove();
        };
      });
    });
  }

  checkLogin();
}
