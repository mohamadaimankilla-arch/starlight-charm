const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";
const CART_KEY = "starlight_charm_cart_v1";
const HISTORY_KEY = "starlight_charm_orders_v1";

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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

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

function readHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); }
  catch { return []; }
}

function saveOrderHistory(entry) {
  const list = readHistory().filter((x) => x.orderId !== entry.orderId);
  list.unshift(entry);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

function updateHistoryStatus(orderId, status) {
  const list = readHistory().map((x) => (x.orderId === orderId ? { ...x, status } : x));
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

function initPosterSlider() {
  const banner = document.querySelector(".poster-banner");
  const track = document.getElementById("promoTrack");
  const dotsWrap = document.getElementById("promoDots");
  if (!banner || !track || !dotsWrap) return;

  const slides = Array.from(track.children);
  if (slides.length <= 1) return;

  let idx = 0;
  let timer = null;

  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "promo-dot";
    b.setAttribute("aria-label", `Slide ${i + 1}`);
    b.addEventListener("click", () => { idx = i; render(); restart(); });
    dotsWrap.appendChild(b);
    return b;
  });

  function render() {
    track.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  }

  function start() {
    stop();
    timer = setInterval(() => { idx = (idx + 1) % slides.length; render(); }, 3800);
  }

  function stop() {
    if (timer !== null) { clearInterval(timer); timer = null; }
  }

  function restart() { stop(); start(); }

  banner.addEventListener("mouseenter", stop);
  banner.addEventListener("mouseleave", start);

  render();
  start();
}

function renderHomeCatalog() {
  const el = document.getElementById("catalog");
  if (!el) return;
  el.innerHTML = PRODUCTS.map((p) => `
    <a class="product-card" href="./product.html?id=${encodeURIComponent(p.id)}" style="border-top:5px solid ${p.color};">
      <img src="${p.img}" alt="${escapeHtml(p.name)}" loading="lazy" />
      <h3>${escapeHtml(p.name)}</h3>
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
    <img src="${item.img}" alt="${escapeHtml(item.name)}" />
    <div>
      <span class="badge-soft">${escapeHtml(item.tag)}</span>
      <h2 style="margin-top:10px;">${escapeHtml(item.name)}</h2>
      <div class="price">RM${item.price.toFixed(2)}</div>
      <label for="qtyInput">Quantity</label>
      <input id="qtyInput" type="number" min="1" value="1" style="max-width:120px;" />
      <button id="addGoCheckoutBtn" type="button">Add to Cart &amp; Proceed to Checkout</button>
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
    const cb = "scCb_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const s = document.createElement("script");
    const timer = setTimeout(() => { cleanup(); reject(new Error("Request timed out")); }, 10000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cb];
      s.remove();
    }

    window[cb] = (d) => {
      cleanup();
      d && d.ok ? resolve(d) : reject(new Error((d && d.error) || "Lookup failed"));
    };

    s.onerror = () => { cleanup(); reject(new Error("Failed to load status")); };

    const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
    s.src = `${APPS_SCRIPT_URL}${sep}orderId=${encodeURIComponent(orderId)}&callback=${cb}`;
    document.body.appendChild(s);
  });
}

function initCheckout() {
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotalText");
  const qtyTextEl = document.getElementById("summaryQtyText");
  const form = document.getElementById("orderForm");
  if (!itemsEl || !form) return;

  let currentOrderId = "";

  function drawCart() {
    const cart = readCart();
    let total = 0;
    let totalQty = 0;
    const entries = Object.entries(cart).filter(([, qty]) => qty > 0);

    if (!entries.length) {
      itemsEl.innerHTML = '<span class="muted">No items selected yet.</span>';
      totalEl.textContent = "RM0.00";
      if (qtyTextEl) qtyTextEl.textContent = "0 pcs";
      return;
    }

    itemsEl.innerHTML = entries.map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return "";
      total += p.price * qty;
      totalQty += Number(qty);
      return `
        <div class="cart-item">
          <span>${escapeHtml(p.name)} (RM${p.price.toFixed(2)})</span>
          <div class="cart-controls">
            <button type="button" class="qty-btn" data-act="dec" data-id="${escapeHtml(id)}">-</button>
            <span>${qty}</span>
            <button type="button" class="qty-btn" data-act="inc" data-id="${escapeHtml(id)}">+</button>
          </div>
        </div>
      `;
    }).join("");

    totalEl.textContent = `RM${total.toFixed(2)}`;
    if (qtyTextEl) qtyTextEl.textContent = `${totalQty} pcs`;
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
      document.getElementById("formStatus").textContent = "Please add at least one item.";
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
    statusEl.textContent = "Saving order...";
    try {
      const result = await postToSheet(payload);
      currentOrderId = result.orderId;
      saveOrderHistory({
        orderId: currentOrderId,
        nama: payload.nama,
        alamat: payload.alamat,
        barang: payload.barang,
        jumlah: total,
        status: "Menunggu Bayaran"
      });

      document.getElementById("orderIdText").textContent = currentOrderId;
      document.getElementById("paymentTotalText").textContent = `RM${total.toFixed(2)}`;
      document.getElementById("paidStatus").textContent = "";
      document.getElementById("confirmPaidBtn").disabled = false;
      document.getElementById("paymentModal").hidden = false;
      statusEl.textContent = `Order ${currentOrderId} recorded.`;
      writeCart({});
      drawCart();
      form.reset();
    } catch (err) {
      statusEl.textContent = `Failed: ${err.message}`;
    }
  });

  document.getElementById("confirmPaidBtn").addEventListener("click", async () => {
    if (!currentOrderId) return;
    const btn = document.getElementById("confirmPaidBtn");
    btn.disabled = true;
    try {
      await postToSheet({ action: "paid", orderId: currentOrderId });
      updateHistoryStatus(currentOrderId, "Sudah Bayar (Menunggu Semakan)");
      document.getElementById("paidStatus").textContent = "Status updated: Sudah Bayar (Menunggu Semakan).";
    } catch (err) {
      btn.disabled = false;
      document.getElementById("paidStatus").textContent = `Update failed: ${err.message}`;
    }
  });

  document.getElementById("checkStatusBtn").addEventListener("click", async () => {
    if (!currentOrderId) return;
    try {
      const d = await fetchOrderStatus(currentOrderId);
      updateHistoryStatus(currentOrderId, d.status);
      document.getElementById("paidStatus").textContent = `Current status: ${d.status}`;
    } catch (err) {
      document.getElementById("paidStatus").textContent = `Error: ${err.message}`;
    }
  });

  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("paymentModal").hidden = true;
  });

  drawCart();
}

function initOrdersPage() {
  const listEl = document.getElementById("orderHistoryList");
  const clearBtn = document.getElementById("clearHistoryBtn");
  const lookupBtn = document.getElementById("lookupBtn");
  if (!listEl && !lookupBtn) return;

  function draw() {
    if (!listEl) return;
    const items = readHistory();
    if (!items.length) {
      listEl.innerHTML = '<span class="muted">No orders saved on this browser yet.</span>';
      return;
    }

    listEl.innerHTML = items.map((o) => `
      <div class="cart-item" style="flex-wrap:wrap;gap:10px;">
        <div>
          <strong>${escapeHtml(o.orderId)}</strong> — ${escapeHtml(o.nama || "-")} (RM${Number(o.jumlah || 0).toFixed(2)})<br />
          <span class="muted">${escapeHtml(o.barang || "")}</span><br />
          <span class="status" style="margin:2px 0 0;">Status: ${escapeHtml(o.status || "Menunggu Bayaran")}</span>
        </div>
        <button type="button" class="btn-secondary btn-inline" data-refresh-id="${escapeHtml(o.orderId)}">Refresh</button>
      </div>
    `).join("");
  }

  if (lookupBtn) {
    lookupBtn.addEventListener("click", async () => {
      const id = document.getElementById("lookupOrderId").value.trim();
      const out = document.getElementById("lookupStatus");
      if (!id) {
        out.textContent = "Enter an Order ID first.";
        return;
      }
      out.textContent = "Checking...";
      try {
        const d = await fetchOrderStatus(id);
        updateHistoryStatus(d.orderId, d.status);
        out.textContent = `${d.orderId} (${d.nama}) — RM${Number(d.jumlah).toFixed(2)} — ${d.status}`;
        draw();
      } catch (err) {
        out.textContent = `Error: ${err.message}`;
      }
    });
  }

  if (listEl) {
    listEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-refresh-id]");
      if (!btn) return;
      const id = btn.dataset.refreshId;
      btn.disabled = true;
      try {
        const d = await fetchOrderStatus(id);
        updateHistoryStatus(id, d.status);
        draw();
      } catch {
        btn.disabled = false;
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem(HISTORY_KEY);
      draw();
    });
  }

  draw();
}

updateNavCount();
initPosterSlider();
renderHomeCatalog();
renderProductDetail();
initCheckout();
initOrdersPage();
