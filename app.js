const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";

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

const cart = new Map();
let currentOrderId = "";

const catalogEl = document.getElementById("catalog");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotalText");
const orderForm = document.getElementById("orderForm");
const formStatusEl = document.getElementById("formStatus");
const paymentModal = document.getElementById("paymentModal");
const orderIdText = document.getElementById("orderIdText");
const paymentTotalText = document.getElementById("paymentTotalText");
const confirmPaidBtn = document.getElementById("confirmPaidBtn");
const checkStatusBtn = document.getElementById("checkStatusBtn");
const paidStatusEl = document.getElementById("paidStatus");
const closeModalBtn = document.getElementById("closeModalBtn");
const lookupOrderIdEl = document.getElementById("lookupOrderId");
const lookupBtn = document.getElementById("lookupBtn");
const lookupStatusEl = document.getElementById("lookupStatus");

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getTotal() {
  let sum = 0;
  for (const entry of cart.values()) sum += entry.item.price * entry.qty;
  return sum;
}

function getSummaryText() {
  const parts = [];
  for (const entry of cart.values()) parts.push(`${entry.item.name} x${entry.qty}`);
  return parts.join(", ");
}

function renderCart() {
  const itemsEl = document.getElementById("cartItems") || cartItemsEl;
  const totalEl = document.getElementById("cartTotalText") || cartTotalEl;

  let total = 0;
  let html = "";

  cart.forEach((entry, id) => {
    total += entry.item.price * entry.qty;
    html += `
      <div class="cart-item">
        <span>${escapeHtml(entry.item.name)} (RM${entry.item.price.toFixed(2)})</span>
        <div class="cart-controls">
          <button type="button" class="qty-btn" data-act="dec" data-id="${id}">-</button>
          <span>${entry.qty}</span>
          <button type="button" class="qty-btn" data-act="inc" data-id="${id}">+</button>
        </div>
      </div>
    `;
  });

  if (itemsEl) {
    itemsEl.innerHTML = html || '<span class="muted">Belum ada barang dipilih.</span>';
  }
  if (totalEl) {
    totalEl.textContent = `RM${total.toFixed(2)}`;
  }
}

function renderCatalog() {
  if (!catalogEl) return;
  catalogEl.innerHTML = "";

  for (const item of PRODUCTS) {
    const card = document.createElement("div");
    card.className = "card";
    card.style.borderTop = `6px solid ${item.color}`;

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "thumb-wrap";

    const img = document.createElement("img");
    img.src = item.img;
    img.alt = item.name;
    img.loading = "lazy";

    const tag = document.createElement("span");
    tag.className = "thumb-tag";
    tag.style.color = item.color;
    tag.textContent = item.tag;

    img.addEventListener("error", () => {
      thumbWrap.className = "thumb-fallback";
      thumbWrap.style.border = `2px dashed ${item.color}88`;
      thumbWrap.style.background = `linear-gradient(135deg, ${item.color}26, #eef3fa)`;
      thumbWrap.innerHTML = `
        <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="10" fill="${item.color}" />
          <circle cx="24" cy="9" r="5" fill="#ffbe1a" />
          <circle cx="24" cy="39" r="5" fill="#ffbe1a" />
          <circle cx="9" cy="24" r="5" fill="#0d2f5a" />
          <circle cx="39" cy="24" r="5" fill="#0d2f5a" />
        </svg>
        <span class="thumb-tag" style="color:${item.color};">${escapeHtml(item.tag)}</span>
      `;
    });

    thumbWrap.appendChild(img);
    thumbWrap.appendChild(tag);

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = `RM${item.price.toFixed(2)}`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.add = item.id;
    btn.textContent = "Tambah ke Troli";

    card.appendChild(thumbWrap);
    card.appendChild(title);
    card.appendChild(price);
    card.appendChild(btn);
    catalogEl.appendChild(card);
  }
}

function initPromoCarousel() {
  const carousel = document.getElementById("promo-section");
  const track = document.getElementById("promoTrack");
  const dotsWrap = document.getElementById("promoDots");
  if (!carousel || !track || !dotsWrap) return;

  const slides = Array.from(track.children);
  if (slides.length <= 1) return;

  let index = 0;
  let timerId = null;

  const dots = slides.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "promo-dot";
    dot.setAttribute("aria-label", `Promo ${i + 1}`);
    dot.addEventListener("click", () => {
      goTo(i);
      restart();
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(nextIndex) {
    index = ((nextIndex % slides.length) + slides.length) % slides.length;
    track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  }

  function start() {
    stop();
    timerId = setInterval(() => goTo(index + 1), 3600);
  }

  function stop() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function restart() {
    stop();
    start();
  }

  carousel.addEventListener("mouseenter", stop);
  carousel.addEventListener("mouseleave", start);

  goTo(0);
  start();
}

if (catalogEl) {
  catalogEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.dataset.add;
    const item = PRODUCTS.find((p) => p.id === id);
    if (!item) return;
    const existing = cart.get(id);
    cart.set(id, { item, qty: existing ? existing.qty + 1 : 1 });
    renderCart();
  });
}

if (cartItemsEl) {
  cartItemsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (!cart.has(id)) return;
    const entry = cart.get(id);
    const nextQty = act === "inc" ? entry.qty + 1 : entry.qty - 1;
    if (nextQty <= 0) cart.delete(id);
    else cart.set(id, { item: entry.item, qty: nextQty });
    renderCart();
  });
}

async function postToSheet(payload) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.error || "Ralat pelayan");
  return data;
}

function fetchOrderStatus(orderId) {
  return new Promise((resolve, reject) => {
    const cleanId = orderId.trim();
    const cbName = "scStatusCb_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
    const script = document.createElement("script");

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Masa tamat menyemak status"));
    }, 10000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }

    window[cbName] = (data) => {
      cleanup();
      if (!data || !data.ok) {
        reject(new Error((data && data.error) || "Gagal semak status"));
        return;
      }
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Gagal memuatkan semakan status"));
    };

    const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
    script.src =
      `${APPS_SCRIPT_URL}${sep}orderId=${encodeURIComponent(cleanId)}` +
      `&callback=${encodeURIComponent(cbName)}`;
    document.body.appendChild(script);
  });
}

if (orderForm) {
  orderForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (cart.size === 0) {
      if (formStatusEl) formStatusEl.textContent = "Pilih sekurang-kurangnya satu barang.";
      return;
    }

    const submitBtn = orderForm.querySelector('button[type="submit"]');
    const total = getTotal();
    const alamatVal = orderForm.alamat ? orderForm.alamat.value.trim() : "";
    const payload = {
      nama: orderForm.nama.value.trim(),
      telefon: orderForm.telefon.value.trim(),
      alamat: alamatVal,
      barang: getSummaryText(),
      jumlah: total
    };

    if (submitBtn) submitBtn.disabled = true;
    if (formStatusEl) formStatusEl.textContent = "Menyimpan order...";
    if (paidStatusEl) paidStatusEl.textContent = "";
    if (confirmPaidBtn) confirmPaidBtn.disabled = false;

    try {
      const result = await postToSheet(payload);
      currentOrderId = result.orderId;
      if (orderIdText) orderIdText.textContent = currentOrderId;
      if (lookupOrderIdEl) lookupOrderIdEl.value = currentOrderId;
      if (paymentTotalText) paymentTotalText.textContent = `RM${total.toFixed(2)}`;
      if (paymentModal) paymentModal.hidden = false;
      if (formStatusEl) formStatusEl.textContent = `Order ${currentOrderId} direkod.`;
      cart.clear();
      renderCart();
      orderForm.reset();
    } catch (err) {
      if (formStatusEl) formStatusEl.textContent = `Gagal: ${err.message}`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

if (confirmPaidBtn) {
  confirmPaidBtn.addEventListener("click", async () => {
    if (!currentOrderId) return;
    confirmPaidBtn.disabled = true;
    if (paidStatusEl) paidStatusEl.textContent = "Mengemas kini status...";
    try {
      await postToSheet({ action: "paid", orderId: currentOrderId });
      if (paidStatusEl) paidStatusEl.textContent = "Status dikemas kini: Sudah Bayar (Menunggu Semakan).";
    } catch (err) {
      if (paidStatusEl) paidStatusEl.textContent = `Gagal kemas kini: ${err.message}`;
      confirmPaidBtn.disabled = false;
    }
  });
}

if (checkStatusBtn) {
  checkStatusBtn.addEventListener("click", async () => {
    if (!currentOrderId) return;
    checkStatusBtn.disabled = true;
    if (paidStatusEl) paidStatusEl.textContent = "Menyemak status di Sheet...";
    try {
      const data = await fetchOrderStatus(currentOrderId);
      if (paidStatusEl) paidStatusEl.textContent = `Status semasa: ${data.status}`;
    } catch (err) {
      if (paidStatusEl) paidStatusEl.textContent = `Ralat semakan: ${err.message}`;
    } finally {
      checkStatusBtn.disabled = false;
    }
  });
}

if (lookupBtn) {
  lookupBtn.addEventListener("click", async () => {
    const orderId = lookupOrderIdEl ? lookupOrderIdEl.value.trim() : "";
    if (!orderId) {
      if (lookupStatusEl) lookupStatusEl.textContent = "Masukkan OrderID dahulu.";
      return;
    }
    lookupBtn.disabled = true;
    if (lookupStatusEl) lookupStatusEl.textContent = "Menyemak...";
    try {
      const data = await fetchOrderStatus(orderId);
      if (lookupStatusEl) {
        lookupStatusEl.textContent = `${data.orderId} (${data.nama}) — RM${Number(data.jumlah).toFixed(2)} — ${data.status}`;
      }
    } catch (err) {
      if (lookupStatusEl) lookupStatusEl.textContent = `Ralat: ${err.message}`;
    } finally {
      lookupBtn.disabled = false;
    }
  });
}

if (closeModalBtn) {
  closeModalBtn.addEventListener("click", () => {
    if (paymentModal) paymentModal.hidden = true;
  });
}

renderCatalog();
renderCart();
initPromoCarousel();
