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
const paidStatusEl = document.getElementById("paidStatus");
const closeModalBtn = document.getElementById("closeModalBtn");

function getTotal() {
  let sum = 0;
  for (const { item, qty } of cart.values()) sum += item.price * qty;
  return sum;
}

function getSummaryText() {
  return [...cart.values()].map(({ item, qty }) => `${item.name} x${qty}`).join(", ");
}

function renderCart() {
  if (cart.size === 0) {
    cartItemsEl.innerHTML = '<span class="muted">Belum ada barang dipilih.</span>';
    cartTotalEl.textContent = "RM0.00";
    return;
  }

  cartItemsEl.innerHTML = "";
  for (const [id, { item, qty }] of cart.entries()) {
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <span>${item.name} (RM${item.price.toFixed(2)})</span>
      <div class="cart-controls">
        <button type="button" class="qty-btn" data-act="dec" data-id="${id}">-</button>
        <span>${qty}</span>
        <button type="button" class="qty-btn" data-act="inc" data-id="${id}">+</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  }
  cartTotalEl.textContent = `RM${getTotal().toFixed(2)}`;
}

function renderCatalog() {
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

catalogEl.addEventListener("click", (e) => {
  const id = e.target.dataset.add;
  if (!id) return;
  const item = PRODUCTS.find((p) => p.id === id);
  const existing = cart.get(id);
  cart.set(id, { item, qty: existing ? existing.qty + 1 : 1 });
  renderCart();
});

cartItemsEl.addEventListener("click", (e) => {
  const { act, id } = e.target.dataset;
  if (!act || !id || !cart.has(id)) return;
  const entry = cart.get(id);
  const nextQty = act === "inc" ? entry.qty + 1 : entry.qty - 1;
  if (nextQty <= 0) cart.delete(id);
  else cart.set(id, { ...entry, qty: nextQty });
  renderCart();
});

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

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (cart.size === 0) {
    formStatusEl.textContent = "Pilih sekurang-kurangnya satu barang.";
    return;
  }

  const submitBtn = orderForm.querySelector('button[type="submit"]');
  const total = getTotal();
  const payload = {
    nama: orderForm.nama.value.trim(),
    telefon: orderForm.telefon.value.trim(),
    barang: getSummaryText(),
    jumlah: total
  };

  submitBtn.disabled = true;
  formStatusEl.textContent = "Menyimpan order...";
  paidStatusEl.textContent = "";
  confirmPaidBtn.disabled = false;

  try {
    const result = await postToSheet(payload);
    currentOrderId = result.orderId;
    orderIdText.textContent = currentOrderId;
    paymentTotalText.textContent = `RM${total.toFixed(2)}`;
    paymentModal.hidden = false;
    formStatusEl.textContent = `Order ${currentOrderId} direkod.`;
    cart.clear();
    renderCart();
    orderForm.reset();
  } catch (err) {
    formStatusEl.textContent = `Gagal: ${err.message}`;
  } finally {
    submitBtn.disabled = false;
  }
});

confirmPaidBtn.addEventListener("click", async () => {
  if (!currentOrderId) return;
  confirmPaidBtn.disabled = true;
  paidStatusEl.textContent = "Mengemas kini status...";
  try {
    await postToSheet({ action: "paid", orderId: currentOrderId });
    paidStatusEl.textContent = "Status dikemas kini: Sudah Bayar (Menunggu Semakan).";
  } catch (err) {
    paidStatusEl.textContent = `Gagal kemas kini: ${err.message}`;
    confirmPaidBtn.disabled = false;
  }
});

closeModalBtn.addEventListener("click", () => {
  paymentModal.hidden = true;
});

renderCatalog();
renderCart();

