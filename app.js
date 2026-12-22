const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwXiYwQR_LUyHH7eGRCUm_mP38YP1I2kIVMHfWTld8S0cJTaanZsPWMt_EX0FAVW0ci/exec";

const PRODUCTS = [
  { id: "tulip", name: "Tulip Keychain", price: 8.0 },
  { id: "flower", name: "Mini Bouquet", price: 18.0 },
  { id: "crown", name: "Starlight Hairpin", price: 6.5 }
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
        <span>${entry.item.name} (RM${entry.item.price.toFixed(2)})</span>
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
    card.innerHTML = `
      <h3>${item.name}</h3>
      <div class="price">RM${item.price.toFixed(2)}</div>
      <button type="button" data-add="${item.id}">Tambah ke Troli</button>
    `;
    catalogEl.appendChild(card);
  }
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
  if (!res.ok) throw new Error
