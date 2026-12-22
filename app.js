const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";
const CART_KEY = "starlight_charm_cart_v1";

const PRODUCTS = [
  { id: "tulip", name: "Tulip Keychain", price: 8.0, tag: "Bestseller", color: "#ff5a5f", img: "./tulip.jpg" },
  { id: "flower", name: "Mini Bouquet", price: 18.0, tag: "Gift Ready", color: "#2b8cbe", img: "./bouquet.jpg" },
  { id: "crown", name: "Starlight Hairpin", price: 6.5, tag: "Kids Pick", color: "#ffbe1a", img: "./crown.jpg" },
  { id: "daisy", name: "Daisy Pen Topper", price: 7.0, tag: "School", color: "#16a34a", img: "./daisy.jpg" },
  { id: "butterfly", name: "Butterfly Clip", price: 9.0, tag: "New", color: "#8b5cf6", img: "./butterfly.jpg" },
  { id: "rose-stalk", name: "Single Rose Stalk", price: 12.0, tag: "Gift", color: "#e11d48", img: "./rose-stalk.jpg" },
  { id: "sunflower", name: "Sunny Sunflower", price: 14.0, tag: "Popular", color: "#eab308", img: "./sunflower.jpg" },
  { id: "bunny-ring", name: "Bunny Ring", price: 6.0, tag: "Cute", color: "#ec4899", img: "./bunny-ring.jpg" },
  { id: "star-wand", name: "Magic Star Wand", price: 11.0, tag: "Playful", color: "#0284c7", img: "./star-wand.jpg" },
  { id: "cat-ear", name: "Kitty Headband", price: 16.0, tag: "Bundle", color: "#f97316", img: "./cat-ear.jpg" },
  { id: "lavender", name: "Lavender Sprig", price: 10.0, tag: "Desk", color: "#7c3aed", img: "./lavender.jpg" },
  { id: "frog-charm", name: "Froggy Bag Charm", price: 9.5, tag: "Trending", color: "#10b981", img: "./frog-charm.jpg" },
  { id: "heart-pin", name: "Heart Brooch", price: 7.5, tag: "Mini", color: "#f43f5e", img: "./heart-pin.jpg" },
  { id: "dino-toy", name: "Mini Dino Craft", price: 13.5, tag: "DIY", color: "#0d9488", img: "./dino-toy.jpg" },
  { id: "gift-box", name: "Party Gift Set (3x)", price: 25.0, tag: "Value", color: "#1d4ed8", img: "./gift-box.jpg" }
];

function readCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "{}"); }
  catch { return {}; }
}

function writeCart(obj) {
  localStorage.setItem(CART_KEY, JSON.stringify(obj));
  updateNavCount();
}

function updateNavCount() {
  const el = document.getElementById("navCartCount");
  if (!el) return;
  const totalQty = Object.values(readCart()).reduce((sum, n) => sum + Number(n || 0), 0);
  el.textContent = String(totalQty);
}

function initPosterSlider() {
  const track = document.getElementById("promoTrack");
  const dotsWrap = document.getElementById("promoDots");
  if (!track || !dotsWrap) return;
  const slides = Array.from(track.children);
  let idx = 0;

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "promo-dot";
    b.addEventListener("click", () => { idx = i; render(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function render() {
    track.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  }

  render();
  setInterval(() => { idx = (idx + 1) % slides.length; render(); }, 3800);
}

function renderHomeCatalog() {
  const el = document.getElementById("catalog");
  if (!el) return;
  el.innerHTML = PRODUCTS.map((p) => `
    <a class="product-card" href="./product.html?id=${encodeURIComponent(p.id)}" style="border-top:5px solid ${p.color};">
      <img src="${p.img}" alt="${p.name}" loading="lazy" />
      <h3>${p.name}</h3>
      <div class="price">RM${p.price.toFixed(2)}</div>
    </a>
  `).join("");
}

function renderProductDetail() {
  const wrap = document.getElementById("productDetail");
  if (!wrap) return;
  const id = new URLSearchParams(location.search).get("id") || PRODUCTS[0].id;
  const item = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

  wrap.innerHTML = `
    <img src="${item.img}" alt="${item.name}" />
    <div>
      <span class="badge-soft">${item.tag}</span>
      <h2 style="margin-top:10px;">${item.name}</h2>
      <div class="price">RM${item.price.toFixed(2)}</div>
      <label for="qtyInput">Kuantiti</label>
      <input id="qtyInput" type="number" min="1" value="1" style="max-width:120px;" />
      <button id="addGoCheckoutBtn" type="button">Add to Cart &amp; Terus ke Checkout</button>
    </div>
  `;

  document.getElementById("addGoCheckoutBtn").addEventListener("click", () => {
    const qty = Math.max(1, Number(document.getElementById("qtyInput").value || 1));
    const cart = readCart();
    cart[item.id] = (cart[item.id] || 0) + qty;
    writeCart(cart);
    location.href = "./checkout.html";
  });
}

async function postToSheet(payload) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function fetchOrderStatus(orderId) {
  return new Promise((resolve, reject) => {
    const cb = "scCb_" + Date.now();
    const s = document.createElement("script");
    window[cb] = (d) => { delete window[cb]; s.remove(); d && d.ok ? resolve(d) : reject(new Error(d?.error || "Gagal")); };
    const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
    s.src = `${APPS_SCRIPT_URL}${sep}orderId=${encodeURIComponent(orderId)}&callback=${cb}`;
    document.body.appendChild(s);
  });
}

function initCheckout() {
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotalText");
  const form = document.getElementById("orderForm");
  if (!itemsEl || !form) return;

  let currentOrderId = "";

  function drawCart() {
    const cart = readCart();
    let total = 0;
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
    if (!entries.length) {
      itemsEl.innerHTML = '<span class="muted">Belum ada barang dipilih.</span>';
      totalEl.textContent = "RM0.00";
      return;
    }
    itemsEl.innerHTML = entries.map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return "";
      total += p.price * qty;
      return `
        <div class="cart-item">
          <span>${p.name} (RM${p.price.toFixed(2)})</span>
          <div class="cart-controls">
            <button type="button" class="qty-btn" data-act="dec" data-id="${id}">-</button>
            <span>${qty}</span>
            <button type="button" class="qty-btn" data-act="inc" data-id="${id}">+</button>
          </div>
        </div>
      `;
    }).join("");
    totalEl.textContent = `RM${total.toFixed(2)}`;
  }

  itemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const cart = readCart();
    const { act, id } = btn.dataset;
    const next = (cart[id] || 0) + (act === "inc" ? 1 : -1);
    if (next <= 0) delete cart[id];
    else cart[id] = next;
    writeCart(cart);
    drawCart();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cart = readCart();
    const parts = [];
    let total = 0;
    for (const [id, qty] of Object.entries(cart)) {
      const p = PRODUCTS.find((x) => x.id === id);
      if (p && qty > 0) {
        parts.push(`${p.name} x${qty}`);
        total += p.price * qty;
      }
    }
    if (!parts.length) {
      document.getElementById("formStatus").textContent = "Pilih sekurang-kurangnya satu barang.";
      return;
    }

    const payload = {
      nama: form.nama.value.trim(),
      telefon: form.telefon.value.trim(),
      alamat: form.alamat.value.trim(),
      barang: parts.join(", "),
      jumlah: total
    };

    const statusEl = document.getElementById("formStatus");
    statusEl.textContent = "Menyimpan order...";
    try {
      const result = await postToSheet(payload);
      currentOrderId = result.orderId;
      document.getElementById("orderIdText").textContent = currentOrderId;
      document.getElementById("paymentTotalText").textContent = `RM${total.toFixed(2)}`;
      document.getElementById("paidStatus").textContent = "";
      document.getElementById("paymentModal").hidden = false;
      statusEl.textContent = `Order ${currentOrderId} direkod.`;
      writeCart({});
      drawCart();
      form.reset();
    } catch (err) {
      statusEl.textContent = `Gagal: ${err.message}`;
    }
  });

  document.getElementById("confirmPaidBtn").addEventListener("click", async () => {
    if (!currentOrderId) return;
    await postToSheet({ action: "paid", orderId: currentOrderId });
    document.getElementById("paidStatus").textContent = "Status dikemas kini: Sudah Bayar (Menunggu Semakan).";
  });

  document.getElementById("checkStatusBtn").addEventListener("click", async () => {
    if (!currentOrderId) return;
    const d = await fetchOrderStatus(currentOrderId);
    document.getElementById("paidStatus").textContent = `Status semasa: ${d.status}`;
  });

  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("paymentModal").hidden = true;
  });

  drawCart();
}

function initLookup() {
  const btn = document.getElementById("lookupBtn");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const id = document.getElementById("lookupOrderId").value.trim();
    const out = document.getElementById("lookupStatus");
    if (!id) return;
    out.textContent = "Menyemak...";
    try {
      const d = await fetchOrderStatus(id);
      out.textContent = `${d.orderId} (${d.nama}) — RM${Number(d.jumlah).toFixed(2)} — ${d.status}`;
    } catch (err) {
      out.textContent = `Ralat: ${err.message}`;
    }
  });
}

updateNavCount();
initPosterSlider();
renderHomeCatalog();
renderProductDetail();
initCheckout();
initLookup();
