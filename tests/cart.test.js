import assert from "node:assert/strict";
import test from "node:test";

import {
  addCartItem,
  formatWon,
  getCartQuantity,
  getCartTotal,
  getItemTotal,
  normalizeCart,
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
