import assert from "node:assert/strict";
import test from "node:test";

import {
  addCartItem,
  formatWon,
  getCartQuantity,
  getCartTotal,
  getItemTotal,
  normalizeCart,
  shippingFee,
  summarize,
  total,
  updateCartItemQuantity,
} from "../cart.js";

// 테스트용 상품 데이터
const mug = {
  id: "P01",
  name: "머그컵",
  price: 12000,
};

// 테스트 1. 가격 표시 및 총금액 계산
test("가격 표시와 장바구니 총금액을 정확하게 계산한다", () => {
  const items = [{ ...mug, qty: 2 }];

  assert.equal(formatWon(12000), "12,000원");
  assert.equal(getItemTotal(items[0]), 24000);
  assert.equal(getCartTotal(items), 24000);
  assert.equal(getCartQuantity(items), 2);
});

// 테스트 2. 상품 수량 제한
test("상품 수량은 최대 99개까지 제한된다", () => {
  const normalized = normalizeCart([{ ...mug, qty: 100 }]);

  const addedAtLimit = addCartItem(normalized, mug);

  const incrementedAtLimit =
    updateCartItemQuantity(normalized, "P01", 1);

  assert.equal(normalized[0].qty, 99);
  assert.equal(addedAtLimit.changed, false);
  assert.equal(incrementedAtLimit.changed, false);
});

// 테스트 3. 잘못된 가격과 수량 검사
test("잘못된 수량과 가격을 거부한다", () => {
  assert.throws(
    () => normalizeCart([{ ...mug, qty: 0 }]),
    TypeError
  );

  assert.throws(
    () => formatWon(-1),
    RangeError
  );
});

// 테스트 4. 장바구니 상품 추가
test("장바구니에 상품을 추가할 수 있다", () => {
  const result = addCartItem([], mug);

  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].qty, 1);
  assert.equal(result.items[0].id, "P01");
});

// 테스트 5. 동일 상품 중복 추가
test("같은 상품을 두 번 담으면 수량이 2개가 된다", () => {
  let cart = addCartItem([], mug).items;

  cart = addCartItem(cart, mug).items;

  assert.equal(cart.length, 1);
  assert.equal(cart[0].qty, 2);
});

// 테스트 6. 장바구니 상품 삭제
test("상품 수량이 0개가 되면 장바구니에서 삭제된다", () => {
  const cart = [{ ...mug, qty: 1 }];

  const result = updateCartItemQuantity(cart, "P01", -1);

  assert.equal(result.items.length, 0);
});

const products = [
  { id: "P01", name: "머그컵", price: 12000 },
  { id: "P02", name: "에코백", price: 18000 },
  { id: "P03", name: "노트", price: 5000 },
];

test("빈 장바구니의 합계는 0원", () => {
  assert.equal(total([]), 0);
});

test("머그컵 2개는 24,000원", () => {
  assert.equal(total([{ price: 12000, qty: 2 }]), 24000);
});

test("머그컵 2개와 노트 1개는 29,000원", () => {
  assert.equal(
    total([
      { price: 12000, qty: 2 },
      { price: 5000, qty: 1 },
    ]),
    29000,
  );
});

test("잘못된 수량 0, -1, 1.5, 100은 계산을 거절", () => {
  for (const qty of [0, -1, 1.5, 100]) {
    assert.throws(() => total([{ price: 12000, qty }]), RangeError);
  }
});

test("합계는 장바구니가 아니라 기준 상품 가격으로 계산", () => {
  const cart = [{ productId: "P01", quantity: 1, price: 100 }];

  assert.equal(summarize(cart, products).subtotal, 12000);
});

test("배송비 경계: 29,999원은 유료, 30,000원은 무료", () => {
  assert.equal(shippingFee(29999), 3000);
  assert.equal(shippingFee(30000), 0);
});

test("예제 주문: 머그컵 2개 + 노트 1개는 배송비 3,000원, 합계 32,000원", () => {
  const cart = [
    { productId: "P01", quantity: 2 },
    { productId: "P03", quantity: 1 },
  ];

  assert.deepEqual(summarize(cart, products), {
    subtotal: 29000,
    discount: 0,
    shipping: 3000,
    payable: 32000,
  });
});

test("머그컵 1개 + 에코백 1개 = 30,000원은 무료배송", () => {
  const cart = [
    { productId: "P01", quantity: 1 },
    { productId: "P02", quantity: 1 },
  ];

  assert.deepEqual(summarize(cart, products), {
    subtotal: 30000,
    discount: 0,
    shipping: 0,
    payable: 30000,
  });
});
