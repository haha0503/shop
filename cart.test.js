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
} from "./cart.js";

const mug = { id: "P01", name: "머그컵", price: 12000 };

test("formats won and calculates item and cart totals", () => {
  const items = [{ ...mug, qty: 2 }];

  assert.equal(formatWon(12000), "12,000원");
  assert.equal(getItemTotal(items[0]), 24000);
  assert.equal(getCartTotal(items), 24000);
  assert.equal(getCartQuantity(items), 2);
});

test("keeps quantities within 1 to 99", () => {
  const normalized = normalizeCart([{ ...mug, qty: 100 }]);
  const addedAtLimit = addCartItem(normalized, mug);
  const incrementedAtLimit = updateCartItemQuantity(normalized, "P01", 1);

  assert.equal(normalized[0].qty, 99);
  assert.equal(addedAtLimit.changed, false);
  assert.equal(incrementedAtLimit.changed, false);
  assert.equal(updateCartItemQuantity([{ ...mug, qty: 1 }], "P01", -1).items.length, 0);
});

test("rejects invalid cart quantities and prices", () => {
  assert.throws(() => normalizeCart([{ ...mug, qty: 0 }]), TypeError);
  assert.throws(() => formatWon(-1), RangeError);
});
