const MAX_QUANTITY = 99;
const numberFormat = new Intl.NumberFormat("ko-KR");

export function formatWon(amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("가격은 0 이상의 정수여야 합니다.");
  }
  return `${numberFormat.format(amount)}원`;
}

export function getItemTotal(item) {
  return item.price * item.qty;
}

export function getCartTotal(items) {
  return items.reduce((total, item) => total + getItemTotal(item), 0);
}

export function getCartQuantity(items) {
  return items.reduce((total, item) => total + item.qty, 0);
}

export function normalizeCart(items) {
  if (!Array.isArray(items)) {
    throw new TypeError("장바구니 데이터는 배열이어야 합니다.");
  }

  return items.map((item) => {
    if (
      !item ||
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      !Number.isSafeInteger(item.price) ||
      item.price < 0 ||
      !Number.isSafeInteger(item.qty) ||
      item.qty < 1
    ) {
      throw new TypeError("장바구니 상품 정보가 올바르지 않습니다.");
    }

    return { ...item, qty: Math.min(item.qty, MAX_QUANTITY) };
  });
}

export function addCartItem(items, product) {
  const existing = items.find((item) => item.id === product.id);
  if (existing?.qty >= MAX_QUANTITY) {
    return { items, changed: false };
  }

  if (existing) {
    return {
      items: items.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
      ),
      changed: true,
    };
  }

  return {
    items: [...items, { id: product.id, name: product.name, price: product.price, qty: 1 }],
    changed: true,
  };
}

export function updateCartItemQuantity(items, id, delta) {
  if (delta !== 1 && delta !== -1) {
    throw new RangeError("수량 변경은 1개씩만 할 수 있습니다.");
  }

  const existing = items.find((item) => item.id === id);
  if (!existing || (delta === 1 && existing.qty >= MAX_QUANTITY)) {
    return { items, changed: false };
  }

  if (delta === -1 && existing.qty === 1) {
    return { items: items.filter((item) => item.id !== id), changed: true };
  }

  return {
    items: items.map((item) =>
      item.id === id ? { ...item, qty: item.qty + delta } : item,
    ),
    changed: true,
  };
}
