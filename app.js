import {
  addItem,
  formatWon,
  normalizeCart,
  removeItem,
  setQuantity,
  summarize,
} from "./cart.js";
import { filterProducts } from "./search.js";

const productList = document.querySelector("#products");
const messageEl = document.querySelector("#message");
const cartCountEl = document.querySelector("#cart-count");
const drawerCountLabel = document.querySelector("#drawer-count-label");
const cartList = document.querySelector("#cart");
const cartSummary = document.querySelector("#summary");
const cartItemsContainer = document.querySelector("#cart-items-container");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector("#cart-backdrop");
const toastEl = document.querySelector("#toast");

const productImages = {
  P01: "./images/mug_photo.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/note_photo.png",
};

let allProducts = [];
let activeCategory = "전체";
let searchQuery = "";
const savedCart = normalizeCart(JSON.parse(localStorage.getItem("baram_cart") || "[]"));
const savedProductsById = new Map(savedCart.map((item) => [item.id, item]));
const state = {
  cart: savedCart.map((item) => ({ productId: item.id, quantity: item.qty })),
};

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.remove("show"), 2000);
}

/* 1. 장바구니 상태 관리 & 렌더링 */
function saveCart() {
  const savedItems = state.cart.map((item) => {
    const product = allProducts.find((entry) => entry.id === item.productId);
    const previous = savedProductsById.get(item.productId);
    return {
      id: item.productId,
      name: product?.name ?? previous?.name ?? item.productId,
      price: product?.price ?? previous?.price ?? 0,
      qty: item.quantity,
    };
  });
  localStorage.setItem("baram_cart", JSON.stringify(savedItems));
}

function update(change) {
  try {
    state.cart = change();
  } catch (error) {
    messageEl.textContent =
      error instanceof RangeError
        ? `${error.message} (1~99 사이의 정수만 입력할 수 있습니다)`
        : "장바구니를 변경하지 못했습니다.";
    renderCart();
    return false;
  }

  messageEl.textContent = "";
  saveCart();
  renderCart();
  return true;
}

function renderCartItems(container, rowTag) {
  container.replaceChildren();

  if (state.cart.length === 0) {
    const empty = document.createElement(rowTag === "li" ? "li" : "p");
    empty.className = "cart-empty";
    empty.textContent = "장바구니가 비어 있습니다.";
    container.append(empty);
    return;
  }

  for (const item of state.cart) {
    const product = allProducts.find((entry) => entry.id === item.productId);
    const savedProduct = savedProductsById.get(item.productId);
    const productName = product?.name ?? savedProduct?.name ?? item.productId;
    const productPrice = product?.price ?? savedProduct?.price;

    const row = document.createElement(rowTag);
    row.className = "cart-item";

    const image = document.createElement("img");
    image.src = productImages[item.productId] || "";
    image.alt = `${productName} 상품 사진`;

    const meta = document.createElement("div");
    meta.className = "cart-item-meta";
    const title = document.createElement("strong");
    title.textContent = productName;
    const price = document.createElement("span");
    price.textContent =
      productPrice === undefined ? "상품 정보 없음" : formatWon(productPrice);
    meta.append(title, price);

    const controls = document.createElement("div");
    controls.className = "qty-controls";
    const quantityLabel = document.createElement("label");
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "99";
    quantityInput.value = String(item.quantity);
    quantityInput.id = `quantity-${container.id}-${item.productId}`;
    quantityLabel.htmlFor = quantityInput.id;
    quantityLabel.textContent = `${productName} 수량`;
    quantityInput.setAttribute("aria-label", quantityLabel.textContent);
    quantityInput.addEventListener("change", () => {
      update(() => setQuantity(state.cart, item.productId, Number(quantityInput.value)));
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn-secondary";
    deleteButton.textContent = `${productName} 삭제`;
    deleteButton.addEventListener("click", () => {
      update(() => removeItem(state.cart, item.productId));
    });

    controls.append(quantityLabel, quantityInput, deleteButton);
    row.append(image, meta, controls);
    container.append(row);
  }
}

function renderCart() {
  const totalQty = state.cart.reduce((total, item) => total + item.quantity, 0);

  cartCountEl.textContent = String(totalQty);
  drawerCountLabel.textContent = `(${totalQty})`;
  try {
    const { subtotal, shipping, payable } = summarize(state.cart, allProducts);
    cartSummary.textContent = `소계 ${formatWon(subtotal)} · 배송비 ${formatWon(shipping)} · 합계 ${formatWon(payable)}`;
  } catch (error) {
    console.error("장바구니 합계를 계산하지 못했습니다.", error);
    cartSummary.textContent = "상품 정보를 확인할 수 없어 합계를 계산하지 못했습니다.";
  }
  renderCartItems(cartList, "li");
  renderCartItems(cartItemsContainer, "div");
}

function addToCart(product) {
  if (update(() => addItem(state.cart, product.id, 1))) {
    showToast(`'${product.name}'이(가) 장바구니에 담겼습니다.`);
  }
}

function openCart() {
  cartBackdrop.hidden = false;
  cartDrawer.hidden = false;
}

function closeCart() {
  cartBackdrop.hidden = true;
  cartDrawer.hidden = true;
}

document.querySelector("#cart-open-btn").addEventListener("click", openCart);
document.querySelector("#cart-close-btn").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.querySelector("#checkout-btn").addEventListener("click", () => {
  if (state.cart.length === 0) {
    showToast("먼저 상품을 담아 주세요.");
    return;
  }
  if (update(() => [])) {
    closeCart();
    showToast("주문이 접수되었습니다. 감사합니다!");
  }
});

/* 2. 검색 및 카테고리 필터 연동 */
function renderProducts() {
  const searchedProducts = filterProducts(allProducts, searchQuery);
  const filtered = searchedProducts.filter(
    (product) => activeCategory === "전체" || product.category === activeCategory,
  );

  productList.replaceChildren();

  if (allProducts.length === 0) {
    messageEl.textContent = "등록된 상품이 없습니다.";
    return;
  }

  if (filtered.length === 0) {
    messageEl.textContent = "검색 결과가 없습니다. 검색 초기화를 눌러 전체 상품을 보세요.";
    return;
  }

  messageEl.textContent = "";
  for (const product of filtered) {
    const card = document.createElement("li");
    card.className = "product-card";

    const artwork = document.createElement("div");
    artwork.className = "product-art";
    const image = document.createElement("img");
    image.className = "product-image";
    image.src = productImages[product.id];
    image.alt = `${product.name} 상품 사진`;
    artwork.append(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const details = document.createElement("div");
    if (product.category) {
      const tag = document.createElement("span");
      tag.className = "product-category-tag";
      tag.textContent = product.category;
      details.append(tag);
    }

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = String(product.name ?? "");

    if (product.description) {
      const desc = document.createElement("p");
      desc.className = "product-desc";
      desc.textContent = product.description;
      details.append(name, desc);
    } else {
      details.append(name);
    }

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatWon(product.price);
    details.append(price);

    const addButton = document.createElement("button");
    addButton.className = "add-to-cart";
    addButton.type = "button";
    addButton.textContent = `${String(product.name ?? "상품")} 담기`;
    addButton.setAttribute("aria-label", `${String(product.name ?? "상품")} 담기`);
    addButton.addEventListener("click", () => addToCart(product));

    info.append(details, addButton);
    card.append(artwork, info);
    productList.append(card);
  }
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === category);
  });
  renderProducts();
}

document.querySelectorAll(".pill").forEach((btn) => {
  btn.addEventListener("click", () => setCategory(btn.dataset.category));
});

document.querySelectorAll(".mega-card").forEach((link) => {
  link.addEventListener("click", () => {
    setCategory(link.dataset.filter);
    document.querySelector("#site-nav").classList.remove("mobile-open");
  });
});

const globalSearchInput = document.querySelector("#global-search-input");
const productSearchInput = document.querySelector("#search");
const resetSearchButton = document.querySelector("#reset");
const searchBarPanel = document.querySelector("#search-bar-panel");

function syncSearch(value) {
  searchQuery = value;
  globalSearchInput.value = value;
  productSearchInput.value = value;
  renderProducts();
}

globalSearchInput.addEventListener("input", (e) => syncSearch(e.target.value));
productSearchInput.addEventListener("input", (e) => syncSearch(e.target.value));
resetSearchButton.addEventListener("click", () => {
  searchQuery = "";
  globalSearchInput.value = "";
  productSearchInput.value = "";
  activeCategory = "전체";
  document.querySelectorAll(".pill").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === activeCategory);
  });
  messageEl.textContent = "";
  renderProducts();
});

document.querySelector("#search-open-btn").addEventListener("click", () => {
  searchBarPanel.hidden = false;
  globalSearchInput.focus();
});

document.querySelector("#search-close-btn").addEventListener("click", () => {
  searchBarPanel.hidden = true;
});

/* 3. 히어로 배경 무드 전환 & 모바일 내비게이션 */
const bgLayers = document.querySelectorAll(".hero-bg-layer");
const dots = document.querySelectorAll(".dot");
const slideCounter = document.querySelector("#slide-counter");
const moodLabel = document.querySelector("#mood-label");
const moodCaptions = [
  "아침의 온기를 담은 블루 세라믹 머그",
  "가방 속 단정한 여백, 데일리 코튼 파우치",
  "스쳐 가는 생각을 붙잡는 바람결 무지 노트",
];
let currentSlide = 0;

function goToSlide(index) {
  currentSlide = (index + bgLayers.length) % bgLayers.length;
  bgLayers.forEach((layer, i) => layer.classList.toggle("active", i === currentSlide));
  dots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
  slideCounter.textContent = `0${currentSlide + 1} / 0${bgLayers.length}`;
  if (moodLabel) {
    moodLabel.textContent = moodCaptions[currentSlide] || "";
  }
}

document.querySelector("#prev-slide").addEventListener("click", () => goToSlide(currentSlide - 1));
document.querySelector("#next-slide").addEventListener("click", () => goToSlide(currentSlide + 1));
dots.forEach((dot) => {
  dot.addEventListener("click", () => goToSlide(Number(dot.dataset.index)));
});

const mobileMenuBtn = document.querySelector("#mobile-menu-btn");
const siteNav = document.querySelector("#site-nav");
mobileMenuBtn.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("mobile-open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

/* 4. 초기 데이터 로드 */
async function loadProducts() {
  try {
    const response = await fetch("./products.json");
    if (!response.ok) {
      messageEl.textContent = `상품 데이터를 불러오지 못했습니다. (HTTP ${response.status})`;
      return;
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
      messageEl.textContent = "상품 데이터 형식이 올바르지 않습니다.";
      return;
    }

    allProducts = products.filter(
      (product) => Number.isSafeInteger(product?.price) && product.price >= 0,
    );
    renderProducts();
  } catch (error) {
    console.error(error);
    messageEl.textContent = "상품 데이터를 불러오지 못했습니다.";
  }
}

await loadProducts();
renderCart();