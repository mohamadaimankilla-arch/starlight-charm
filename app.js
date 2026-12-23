const API_URL = window.STARLIGHT_API_URL || ""; // Isi URL Web App Google Apps Script jika belum di-set di HTML
const CART_KEY = "starlight_charm_cart_v1";
const LAST_ORDER_KEY = "starlight_charm_last_order_v1";
const FALLBACK_IMAGE = "./store-profile.jpg";

const STATUS_PENDING = "Pending Payment";
const STATUS_PAID = "Paid (Pending Verification)";

const PRODUCTS = [
  { id: "tulip-keychain", name: "Tulip Keychain", price: 8, image: "./tulip.jpg", desc: "Handmade pipe cleaner tulip keychain with metal ring." },
  { id: "mini-bouquet", name: "Mini Bouquet", price: 18, image: "./bouquet.jpg", desc: "Pastel floral pipe cleaner bouquet tied with satin ribbon." },
  { id: "star-crown", name: "Star Crown Charm", price: 12, image: "./crown.jpg", desc: "Sparkly gold & yellow star charm for bags or desk display." },
  { id: "daisy-stem", name: "Daisy Stem", price: 7, image: "./daisy.jpg", desc: "Single white daisy pipe cleaner stalk." },
  { id: "dino-buddy", name: "Dino Desk Buddy", price: 24, image: "./dino-toy.jpg", desc: "Cute teal pipe cleaner dinosaur figurine." },
  { id: "rose-wrap", name: "Single Rose Wrap", price: 10, image: "./rose-stalk.jpg", desc: "Wrapped pipe cleaner rose for gifts and door gifts." },
  { id: "bunny-ears", name: "Bunny Ring", price: 9, image: "./bunny-ring.jpg", desc: "Playful pipe cleaner bunny accessory." },
  { id: "sunflower-pot", name: "Mini Sunflower", price: 16, image: "./sunflower.jpg", desc: "Desk-sized sunflower arrangement." },
  { id: "butterfly-pin", name: "Butterfly Pin", price: 8, image: "./butterfly.jpg", desc: "Lightweight pipe cleaner butterfly brooch." },
  { id: "lavender-bundle", name: "Lavender Stalk", price: 14, image: "./lavender.jpg", desc: "Soft purple lavender stem tied neatly." },
  { id: "heart-keyring", name: "Heart Pin", price: 7, image: "./heart-pin.jpg", desc: "Compact heart charm for everyday keys." },
  { id: "gift-box-duo", name: "Gift Box", price: 28, image: "./gift-box.jpg", desc: "Curated gift box ready for presentation." },
  { id: "frog-charm", name: "Frog Charm", price: 9, image: "./frog-charm.jpg", desc: "Cute green frog pipe cleaner keychain." },
  { id: "cat-ear-band", name: "Cat Ear Headband", price: 15, image: "./cat-ear.jpg", desc: "Handmade cat-ear headband for events and gifts." },
  { id: "star-wand", name: "Star Wand", price: 11, image: "./star-wand.jpg", desc: "Event-ready star wand prepared for student & club functions." }
];

function normalizeStatus(raw) {
  const val = String(raw || "").trim();
  if (val === "Sudah Bayar (Menunggu Semakan)") return STATUS_PAID;
  if (val === "Menunggu Bayaran") return STATUS_PENDING;
  return val || STATUS_PENDING;
}

function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item) => {
        if (!item || !item.id) return null;
        const prod = PRODUCTS.find((p) => p.id === item.id);
        const rawPrice = Number(item.price);
        const price = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : Number(prod?.price || 0);
        const qty = Math.max(0, Math.floor(Number(item.qty ?? 0)));
        if (!qty) return null;
        return {
          id: item.id,
          name: item.name || prod?.name || item.id,
          price,
          qty
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCounts();
}

function updateCartCounts() {
  const totalQty = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(totalQty);
  });
}

function formatRM(amount) {
  const num = Number(amount);
  return `RM${(Number.isFinite(num) ? num : 0).toFixed(2)}`;
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
}

function addToCart(productId, qty = 1) {
  const product = getProductById(productId);
  const cart = getCart();
  const addQty = Math.max(1, Math.floor(Number(qty) || 1));
  const price = Number(product.price) || 0;

  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += addQty;
    existing.price = price;
    existing.name = product.name;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price,
      qty: addQty
    });
  }

  saveCart(cart);
}

function renderCatalog() {
  const catalog = document.getElementById("catalog");
  if (!catalog) return;

  catalog.innerHTML = PRODUCTS.map((p) => `
    <a class="product-card" href="./product.html?id=${encodeURIComponent(p.id)}">
      <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
      <h3>${p.name}</h3>
      <span class="price">${formatRM(p.price)}</span>
    </a>
  `).join("");
}

function initPromoSlider() {
  const track = document.getElementById("promoTrack");
  const dotsEl = document.getElementById("promoDots");
  if (!track || !dotsEl) return;

  const slides = Array.from(track.children);
  if (slides.length <= 1) return;

  let index = 0;
  dotsEl.innerHTML = slides.map((_, i) =>
    `<button type="button" class="promo-dot${i === 0 ? " is-active" : ""}" aria-label="Slide ${i + 1}"></button>`
  ).join("");

  const dots = Array.from(dotsEl.children);
  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, idx) => d.classList.toggle("is-active", idx === index));
  }

  dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
  setInterval(() => goTo(index + 1), 4500);
}

function renderProductDetail() {
  const container = document.getElementById("productDetail");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const product = getProductById(params.get("id") || PRODUCTS[0].id);

  container.innerHTML = `
    <img src="${product.image}" alt="${product.name}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
    <div>
      <h2>${product.name}</h2>
      <p class="price">${formatRM(product.price)}</p>
      <p class="muted" style="margin: 12px 0;">${product.desc}</p>
      <button type="button" id="addDetailBtn">Add to Cart</button>
      <a class="link-btn" href="./checkout.html">Proceed to Checkout</a>
      <p class="status" id="detailStatus"></p>
    </div>
  `;

  document.getElementById("addDetailBtn")?.addEventListener("click", () => {
    addToCart(product.id, 1);
    const st = document.getElementById("detailStatus");
    if (st) st.textContent = `${product.name} added to cart.`;
  });
}

function renderCheckoutCart() {
  const listEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!listEl || !totalEl) return;

  const cart = getCart();
  if (!cart.length) {
    listEl.innerHTML = `<p class="muted">Your cart is empty.</p>`;
    totalEl.textContent = formatRM(0);
    return;
  }

  let total = 0;
  listEl.innerHTML = cart.map((item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.qty) || 0;
    const subtotal = price * qty;
    total += subtotal;
    return `
      <div class="cart-item">
        <span>${item.name} (${formatRM(subtotal)})</span>
        <div class="cart-controls">
          <button type="button" class="qty-btn" data-dec="${item.id}">-</button>
          <span>${qty}</span>
          <button type="button" class="qty-btn" data-inc="${item.id}">+</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = formatRM(total);

  listEl.querySelectorAll("[data-inc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cartNow = getCart();
      const target = cartNow.find((i) => i.id === btn.dataset.inc);
      if (target) target.qty += 1;
      saveCart(cartNow);
      renderCheckoutCart();
    });
  });

  listEl.querySelectorAll("[data-dec]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cartNow = getCart()
        .map((i) => (i.id === btn.dataset.dec ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
      saveCart(cartNow);
      renderCheckoutCart();
    });
  });
}

async function postToApi(payload) {
  if (!API_URL) throw new Error("API URL is not configured.");
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

function fetchOrderJsonp(orderId) {
  return new Promise((resolve, reject) => {
    if (!API_URL) return reject(new Error("API URL is not configured."));
    const cbName = `scJsonp_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Request timed out."));
    }, 10000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.src = `${API_URL}?orderId=${encodeURIComponent(orderId)}&callback=${cbName}`;
    script.onerror = () => {
      cleanup();
      reject(new Error("Failed to load order status."));
    };
    document.body.appendChild(script);
  });
}

function initCheckoutModal() {
  const form = document.getElementById("checkoutForm");
  const backdrop = document.getElementById("qrModal");
  const statusEl = document.getElementById("paymentStatus");
  const orderIdEl = document.getElementById("modalOrderId");
  const totalEl = document.getElementById("modalTotal");
  const paidBtn = document.getElementById("confirmPaidBtn");
  const refreshBtn = document.getElementById("refreshStatusBtn");
  const closeBtn = document.getElementById("closeModalBtn");

  if (!form || !backdrop) return;

  let currentOrderId = "";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cart = getCart();
    if (!cart.length) {
      if (statusEl) statusEl.textContent = "Please add at least one item to cart.";
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const nama = document.getElementById("customerName")?.value.trim() || "";
    const telefon = document.getElementById("customerPhone")?.value.trim() || "";
    const alamat = document.getElementById("customerAddress")?.value.trim() || "";
    const barang = cart.map((i) => `${i.name} x${i.qty}`).join(", ");
    const jumlah = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);

    try {
      const result = await postToApi({ nama, telefon, alamat, barang, jumlah });
      if (!result.ok) throw new Error(result.error || "Failed to create order.");

      currentOrderId = result.orderId;
      localStorage.setItem(LAST_ORDER_KEY, currentOrderId);
      if (orderIdEl) orderIdEl.textContent = currentOrderId;
      if (totalEl) totalEl.textContent = formatRM(jumlah);
      if (statusEl) statusEl.textContent = `Status: ${normalizeStatus(result.status)}`;
      backdrop.hidden = false;
      saveCart([]);
      renderCheckoutCart();
    } catch (err) {
      if (statusEl) statusEl.textContent = `Error: ${err.message}`;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  paidBtn?.addEventListener("click", async () => {
    if (!currentOrderId) return;
    paidBtn.disabled = true;
    try {
      const result = await postToApi({ action: "paid", orderId: currentOrderId });
      if (!result.ok) throw new Error(result.error || "Update failed.");
      const nextStatus = normalizeStatus(result.status || STATUS_PAID);
      if (statusEl) statusEl.textContent = `Status updated: ${nextStatus}.`;
    } catch (err) {
      if (statusEl) statusEl.textContent = `Error: ${err.message}`;
    } finally {
      paidBtn.disabled = false;
    }
  });

  refreshBtn?.addEventListener("click", async () => {
    if (!currentOrderId) return;
    refreshBtn.disabled = true;
    try {
      const data = await fetchOrderJsonp(currentOrderId);
      if (!data.ok) throw new Error(data.error || "Order not found.");
      const nextStatus = normalizeStatus(data.status);
      if (statusEl) statusEl.textContent = `Status: ${nextStatus}.`;
    } catch (err) {
      if (statusEl) statusEl.textContent = `Error: ${err.message}`;
    } finally {
      refreshBtn.disabled = false;
    }
  });

  closeBtn?.addEventListener("click", () => {
    backdrop.hidden = true;
  });
}

function initOrderLookup() {
  const input = document.getElementById("orderLookupInput");
  const btn = document.getElementById("orderLookupBtn");
  const resultEl = document.getElementById("orderLookupResult");
  if (!input || !btn || !resultEl) return;

  const savedId = localStorage.getItem(LAST_ORDER_KEY) || "";
  if (savedId && !input.value) input.value = savedId;

  async function lookup() {
    const orderId = input.value.trim();
    if (!orderId) {
      resultEl.textContent = "Please enter an Order ID.";
      return;
    }
    btn.disabled = true;
    resultEl.textContent = "Checking...";
    try {
      const data = await fetchOrderJsonp(orderId);
      if (!data.ok) {
        resultEl.textContent = data.error || "Order not found.";
        return;
      }
      const status = normalizeStatus(data.status);
      resultEl.textContent = `${data.orderId} — ${data.nama} (${formatRM(data.jumlah)}) | Status: ${status}`;
    } catch (err) {
      resultEl.textContent = `Error: ${err.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  btn.addEventListener("click", lookup);
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartCounts();
  initPromoSlider();
  renderCatalog();
  renderProductDetail();
  renderCheckoutCart();
  initCheckoutModal();
  initOrderLookup();
});
