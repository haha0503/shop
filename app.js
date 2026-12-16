import { loadCart, saveCart } from "./storage.js";
import { summarize, total } from "./cart.js";

const PRODUCTS = [
  {
    id: "P01",
    name: "구름 머그컵",
    category: "테이블웨어",
    price: 12000,
    description: "아침의 첫 온기를 오래 머금는 세라믹 머그",
    image: "./images/mug_photo.png",
  },
  {
    id: "P02",
    name: "바람 파우치",
    category: "패브릭",
    price: 18000,
    description: "손끝에 부드럽게 감기는 코튼 패브릭 파우치",
    image: "./images/pouch_photo.png",
  },
  {
    id: "P03",
    name: "하늘 노트",
    category: "문구",
    price: 5000,
    description: "문득 떠오른 생각을 차분히 기록하는 무선 노트",
    image: "./images/note_photo.png",
  },
];

const FAN_MOOD_LABELS = [
  "구름 머그컵 — 아침의 온기를 담은 블루 세라믹 머그",
  "바람 파우치 — 손끝에 부드럽게 감기는 코튼 패브릭 파우치",
  "하늘 노트 — 문득 떠오른 생각을 차분히 기록하는 무선 노트",
];

let selectedCategory = "전체";
let searchQuery = "";
let currentFanIndex = 0;
let cart = new Map();

function formatPrice(value) {
  return `${Number(value).toLocaleString("ko-KR")}원`;
}

function showToast(text) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2000);
}

/* ===== 1. 상품 필터 & 렌더링 ===== */
function getFilteredProducts() {
  const q = searchQuery.trim().toLowerCase();
  return PRODUCTS.filter((product) => {
    const matchCategory =
      selectedCategory === "전체" || product.category === selectedCategory;
    const matchQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.description.toLowerCase().includes(q) ||
      product.category.toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });
}

function renderProducts() {
  const listEl = document.getElementById("products");
  const msgEl = document.getElementById("message");
  const countEl = document.getElementById("count");
  if (!listEl) return;

  const filtered = getFilteredProducts();
  if (countEl) countEl.textContent = `상품 ${filtered.length}개`;
  listEl.innerHTML = "";

  if (filtered.length === 0) {
    if (msgEl) msgEl.textContent = "조건에 맞는 물건이 없습니다.";
    return;
  }

  if (msgEl) msgEl.textContent = "";

  filtered.forEach((product) => {
    const li = document.createElement("li");
    li.className = "product-card";
    li.dataset.category = product.category;
    li.dataset.name = product.name;
    li.dataset.desc = product.description;

    li.innerHTML = `
      <div class="product-art">
        <img class="product-image" src="${product.image}" alt="${product.name}" />
      </div>
      <div class="product-info">
        <div>
          <span class="product-category-tag">${product.category}</span>
          <h3 class="product-name">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <p class="product-price">${formatPrice(product.price)}</p>
        </div>
        <button type="button" class="add-to-cart" data-id="${product.id}">담기</button>
      </div>
    `;
    listEl.appendChild(li);
  });
}

function syncCategoryUI(category) {
  selectedCategory = category;
  document.querySelectorAll("#category-pills .pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.category === category);
  });
  renderProducts();
}

/* ===== 2. 장바구니 상태 & 렌더링 ===== */
function addToCart(productId, qty = 1) {
  const product = PRODUCTS.find((item) => item.id === productId);
  if (!product) return;

  const currentQty = cart.get(productId) || 0;
  update((nextCart) => nextCart.set(productId, currentQty + qty));
  showToast(`‘${product.name}’을(를) 장바구니에 담았습니다.`);
}

function updateCartQty(productId, nextQty) {
  update((nextCart) => {
    if (nextQty <= 0) {
      nextCart.delete(productId);
    } else {
      nextCart.set(productId, nextQty);
    }
  });
}

function update(change) {
  const nextCart = new Map(cart);
  change(nextCart);
  saveCart(
    localStorage,
    Array.from(nextCart, ([productId, quantity]) => ({ productId, quantity })),
  );
  cart = nextCart;
  renderCart();
}

function renderCart() {
  const inlineCartEl = document.getElementById("cart");
  const summaryEl = document.getElementById("summary");
  const drawerBodyEl = document.getElementById("cart-items-container");
  const countBadgeEl = document.getElementById("cart-count");
  const drawerCountEl = document.getElementById("drawer-count-label");
  const drawerTotalEl = document.querySelector(".cart-total-row strong");

  const cartItems = Array.from(cart, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
  const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const { subtotal, shipping, payable } = summarize(cartItems, PRODUCTS);

  if (countBadgeEl) countBadgeEl.textContent = String(totalQty);
  if (drawerCountEl) drawerCountEl.textContent = `(${totalQty})`;

  if (cart.size === 0) {
    if (inlineCartEl) {
      inlineCartEl.innerHTML = `<li class="cart-empty">장바구니가 비어 있어요.</li>`;
    }
    if (summaryEl) {
      summaryEl.textContent = "장바구니에 담긴 물건이 없습니다. 배송비 0원 · 30,000원 이상 무료배송";
    }
    if (drawerBodyEl) {
      drawerBodyEl.innerHTML = `<p class="cart-empty">장바구니가 비어 있어요.</p>`;
    }
    if (drawerTotalEl) {
      drawerTotalEl.textContent = "0원";
    }
    return;
  }

  if (inlineCartEl) {
    inlineCartEl.innerHTML = "";
    cart.forEach((qty, id) => {
      const product = PRODUCTS.find((item) => item.id === id);
      if (!product) return;

      const li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML = `
        <img src="${product.image}" alt="${product.name}" />
        <div class="cart-item-meta">
          <strong>${product.name}</strong>
          <span>${formatPrice(product.price)} × ${qty}개 = ${formatPrice(total([{ price: product.price, qty }]))}</span>
        </div>
        <div class="qty-controls">
          <label for="qty-${product.id}">수량</label>
          <input id="qty-${product.id}" type="number" min="1" value="${qty}" data-qty-id="${product.id}" />
          <button type="button" class="qty-btn" data-remove-id="${product.id}">삭제</button>
        </div>
      `;
      inlineCartEl.appendChild(li);
    });
  }

  if (summaryEl) {
    summaryEl.textContent = `총 ${totalQty}개 선택 · 소계 ${formatPrice(subtotal)} · 배송비 ${formatPrice(shipping)} · 합계 ${formatPrice(payable)} · 30,000원 이상 무료배송`;
  }

  if (drawerBodyEl) {
    drawerBodyEl.innerHTML = "";
    cart.forEach((qty, id) => {
      const product = PRODUCTS.find((item) => item.id === id);
      if (!product) return;

      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      itemEl.innerHTML = `
        <img src="${product.image}" alt="${product.name}" />
        <div class="cart-item-meta">
          <strong>${product.name}</strong>
          <span>${formatPrice(total([{ price: product.price, qty }]))}</span>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-dec-id="${product.id}" aria-label="수량 감소">-</button>
          <span>${qty}</span>
          <button type="button" class="qty-btn" data-inc-id="${product.id}" aria-label="수량 증가">+</button>
          <button type="button" class="qty-btn" data-remove-id="${product.id}">삭제</button>
        </div>
      `;
      drawerBodyEl.appendChild(itemEl);
    });
  }

  if (drawerTotalEl) {
    drawerTotalEl.textContent = formatPrice(payable);
  }
}

/* ===== 3. 부채꼴(Fan) 쇼케이스 & curation-1~3 배경 동기화 ===== */
function updateFanStage(index) {
  const total = 3;
  currentFanIndex = ((index % total) + total) % total;

  document.querySelectorAll(".fan-card").forEach((card, idx) => {
    card.classList.remove("is-active", "is-next", "is-prev");
    if (idx === currentFanIndex) {
      card.classList.add("is-active");
    } else if (idx === (currentFanIndex + 1) % total) {
      card.classList.add("is-next");
    } else {
      card.classList.add("is-prev");
    }
  });

  document.querySelectorAll(".hero-bg-layer").forEach((layer, idx) => {
    layer.classList.toggle("active", idx === currentFanIndex);
  });

  document.querySelectorAll("#slider-dots .dot").forEach((dot, idx) => {
    dot.classList.toggle("active", idx === currentFanIndex);
  });

  const counterEl = document.getElementById("slide-counter");
  const labelEl = document.getElementById("mood-label");
  if (counterEl) counterEl.textContent = `0${currentFanIndex + 1} / 03`;
  if (labelEl) labelEl.textContent = FAN_MOOD_LABELS[currentFanIndex];
}

/* ===== 4. 드로어 / 검색 / 연대기 이벤트 바인딩 ===== */
function openCartDrawer() {
  const backdrop = document.getElementById("cart-backdrop");
  const drawer = document.getElementById("cart-drawer");
  if (backdrop) backdrop.hidden = false;
  if (drawer) drawer.hidden = false;
}

function closeCartDrawer() {
  const backdrop = document.getElementById("cart-backdrop");
  const drawer = document.getElementById("cart-drawer");
  if (backdrop) backdrop.hidden = true;
  if (drawer) drawer.hidden = true;
}

document.addEventListener("DOMContentLoaded", () => {
  const { cart: savedCart, warning } = loadCart(localStorage, PRODUCTS);
  cart = new Map(savedCart.map(({ productId, quantity }) => [productId, quantity]));

  renderProducts();
  renderCart();
  if (warning) {
    const messageEl = document.getElementById("message");
    if (messageEl) messageEl.textContent = warning;
  }
  updateFanStage(0);

  // 카테고리 알약 버튼
  document.querySelectorAll("#category-pills .pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      syncCategoryUI(pill.dataset.category || "전체");
    });
  });

  // 상단 메가 드롭다운 카테고리 링크
  document.querySelectorAll(".mega-card[data-filter]").forEach((link) => {
    link.addEventListener("click", () => {
      syncCategoryUI(link.dataset.filter || "전체");
    });
  });

  // 상품 목록 검색 & 상단 검색 동기화
  const inlineSearch = document.getElementById("search");
  const globalSearch = document.getElementById("global-search-input");

  inlineSearch?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (globalSearch) globalSearch.value = searchQuery;
    renderProducts();
  });

  globalSearch?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    if (inlineSearch) inlineSearch.value = searchQuery;
    renderProducts();
  });

  // 초기화 버튼
  document.getElementById("reset")?.addEventListener("click", () => {
    searchQuery = "";
    if (inlineSearch) inlineSearch.value = "";
    if (globalSearch) globalSearch.value = "";
    syncCategoryUI("전체");
  });

  // 상단 검색 패널 토글
  const searchPanel = document.getElementById("search-bar-panel");
  document.getElementById("search-open-btn")?.addEventListener("click", () => {
    if (!searchPanel) return;
    searchPanel.hidden = !searchPanel.hidden;
    if (!searchPanel.hidden) globalSearch?.focus();
  });

  document.getElementById("search-close-btn")?.addEventListener("click", () => {
    if (searchPanel) searchPanel.hidden = true;
  });

  // 모바일 내비게이션 토글
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const siteNav = document.getElementById("site-nav");
  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = siteNav?.classList.toggle("mobile-open");
    mobileMenuBtn.setAttribute("aria-expanded", String(Boolean(isOpen)));
  });

  // 상품 담기 & 장바구니 조작 (이벤트 위임)
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".add-to-cart");
    if (addBtn) {
      addToCart(addBtn.dataset.id, 1);
      return;
    }

    const fanAddBtn = e.target.closest(".fan-add-btn");
    if (fanAddBtn) {
      e.stopPropagation();
      addToCart(fanAddBtn.dataset.addId, 1);
      return;
    }

    const incBtn = e.target.closest("[data-inc-id]");
    if (incBtn) {
      const id = incBtn.dataset.incId;
      updateCartQty(id, (cart.get(id) || 0) + 1);
      return;
    }

    const decBtn = e.target.closest("[data-dec-id]");
    if (decBtn) {
      const id = decBtn.dataset.decId;
      updateCartQty(id, (cart.get(id) || 0) - 1);
      return;
    }

    const removeBtn = e.target.closest("[data-remove-id]");
    if (removeBtn) {
      updateCartQty(removeBtn.dataset.removeId, 0);
      return;
    }
  });

  document.addEventListener("change", (e) => {
    const qtyInput = e.target.closest("[data-qty-id]");
    if (qtyInput) {
      const id = qtyInput.dataset.qtyId;
      const val = parseInt(qtyInput.value, 10);
      updateCartQty(id, Number.isNaN(val) ? 1 : val);
    }
  });

  // 부채꼴 카드 전환
  document.querySelectorAll(".fan-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".fan-add-btn")) return;
      updateFanStage(Number(card.dataset.fanIndex));
    });
  });

  document.getElementById("prev-slide")?.addEventListener("click", () => {
    updateFanStage(currentFanIndex - 1);
  });

  document.getElementById("next-slide")?.addEventListener("click", () => {
    updateFanStage(currentFanIndex + 1);
  });

  document.querySelectorAll("#slider-dots .dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      updateFanStage(Number(dot.dataset.index));
    });
  });

  // 장바구니 드로어 열기/닫기 & 주문하기
  document.getElementById("cart-open-btn")?.addEventListener("click", openCartDrawer);
  document.getElementById("cart-close-btn")?.addEventListener("click", closeCartDrawer);
  document.getElementById("cart-backdrop")?.addEventListener("click", closeCartDrawer);

  document.getElementById("checkout-btn")?.addEventListener("click", () => {
    if (cart.size === 0) {
      showToast("장바구니가 비어 있어요.");
      return;
    }
    update((nextCart) => nextCart.clear());
    closeCartDrawer();
    showToast("주문이 접수되었습니다. 감사합니다!");
  });

  // 브랜드 현황 · 세로 선 연대기 토글
  const timelineBtn = document.getElementById("timeline-toggle-btn");
  const timelinePanel = document.getElementById("brand-timeline-panel");
  timelineBtn?.addEventListener("click", () => {
    const isExpanded = timelineBtn.getAttribute("aria-expanded") === "true";
    timelineBtn.setAttribute("aria-expanded", String(!isExpanded));
    if (timelinePanel) {
      timelinePanel.hidden = isExpanded;
    }
  });
});
