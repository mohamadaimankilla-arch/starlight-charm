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

function pulseFeedback(el, isError = false) {
  if (!el) return;
  el.classList.remove("is-feedback", "is-error");
  void el.offsetWidth;
  el.classList.add(isError ? "is-error" : "is-feedback");
}

function bumpCartLinks() {
  document.querySelectorAll('a[href*="checkout.html"]').forEach((link) => {
    link.classList.remove("is-bump");
    void link.offsetWidth;
    link.classList.add("is-bump");
  });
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
  bumpCartLinks();
}

function renderCatalogSkeleton(count = 8) {
  const catalog = document.getElementById("catalog");
  if (!catalog) return;
  catalog.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-box skeleton-img"></div>
      <div class="skeleton-box skeleton-line"></div>
      <div class="skeleton-box skeleton-pill"></div>
    </div>
  `).join("");
}

function renderCatalog() {
  const catalog = document.getElementById("catalog");
  if (!catalog) return;

  renderCatalogSkeleton(8);

  try {
    requestAnimationFrame(() => {
      catalog.innerHTML = PRODUCTS.map((p, idx) => `
        <a class="product-card" style="--i:${idx}" href="./product.html?id=${encodeURIComponent(p.id)}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
          <h3>${p.name}</h3>
          <span class="price">${formatRM(p.price)}</span>
        </a>
      `).join("");
    });
  } catch (err) {
    catalog.innerHTML = `<p class="muted">Failed to load catalog: ${err.message}</p>`;
  }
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
    index = (i + slides
