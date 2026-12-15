export const MIN_QTY = 1;
export const MAX_QTY = 99;
export const FREE_SHIPPING_MIN = 30000;
export const SHIPPING_FEE = 3000;
const numberFormat = new Intl.NumberFormat("ko-KR");

export function isValidQuantity(qty) {
  return Number.isInteger(qty) && qty >= MIN_QTY && qty <= MAX_QTY;
}

function assertValidQuantity(qty) {
  if (!isValidQuantity(qty)) {
    throw new RangeError(`허용되지 않는 수량: ${qty}`);
  }
}

export function addItem(cart, productId, qty = 1) {
  assertValidQuantity(qty);

  const existing = cart.find((item) => item.productId === productId);
  const nextQuantity = (existing?.quantity ?? 0) + qty;
  assertValidQuantity(nextQuantity);

  if (!existing) {
    return [...cart, { productId, quantity: qty }];
  }

  return cart.map((item) =>
    item.productId === productId ? { productId, quantity: nextQuantity } : item,
  );
}

export function setQuantity(cart, productId, qty) {
  assertValidQuantity(qty);
  return cart.map((item) =>
    item.productId === productId ? { productId, quantity: qty } : item,
  );
}

export function removeItem(cart, productId) {
  return cart.filter((item) => item.productId !== productId);
}

export function toLines(cart, products) {
  return cart.map((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) {
      throw new Error(`상품을 찾을 수 없습니다: ${item.productId}`);
    }

    return {
      productId: item.productId,
      name: product.name,
      price: product.price,
      qty: item.quantity,
    };
  });
}

export function total(lines) {
  return lines.reduce((subtotal, line) => {
    if (!isValidQuantity(line.qty)) {
      throw new RangeError(`허용되지 않는 수량: ${line.qty}`);
    }
    return subtotal + line.price * line.qty;
  }, 0);
}

export function shippingFee(subtotal) {
  if (subtotal === 0 || subtotal >= FREE_SHIPPING_MIN) {
    return 0;
  }
  return SHIPPING_FEE;
}

export function summarize(cart, products) {
  const subtotal = total(toLines(cart, products));
  const discount = 0;
  const shipping = shippingFee(subtotal);
  const payable = subtotal - discount + shipping;
  return { subtotal, discount, shipping, payable };
}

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

    return { ...item, qty: Math.min(item.qty, MAX_QTY) };
  });
}

export function addCartItem(items, product) {
  const existing = items.find((item) => item.id === product.id);
  if (existing?.qty >= MAX_QTY) {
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
  if (!existing || (delta === 1 && existing.qty >= MAX_QTY)) {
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
