import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCartTotals,
  calculateShippingCents,
  formatEuroCents,
  isValidEmail,
  isValidPostalCode,
  SHOP_FREE_SHIPPING_THRESHOLD_CENTS,
  SHOP_SHIPPING_CENTS
} from "./shop-pricing.ts";

test("shipping is free from € 45,00 and € 4,95 below that threshold", () => {
  assert.equal(calculateShippingCents(0), 0);
  assert.equal(calculateShippingCents(950), SHOP_SHIPPING_CENTS);
  assert.equal(calculateShippingCents(4499), SHOP_SHIPPING_CENTS);
  assert.equal(calculateShippingCents(SHOP_FREE_SHIPPING_THRESHOLD_CENTS), 0);
  assert.equal(calculateShippingCents(5950), 0);
});

test("cart totals compute subtotal, shipping, total, and free-shipping gap accurately", () => {
  const below = calculateCartTotals([
    { unitAmountCents: 3950, quantity: 1 }
  ]);
  assert.equal(below.itemCount, 1);
  assert.equal(below.subtotalCents, 3950);
  assert.equal(below.shippingCents, 495);
  assert.equal(below.totalCents, 4445);
  assert.equal(below.freeShippingRemainingCents, 550);
  assert.equal(below.qualifiesForFreeShipping, false);

  const above = calculateCartTotals([
    { unitAmountCents: 3950, quantity: 1 },
    { unitAmountCents: 950, quantity: 1 }
  ]);
  assert.equal(above.itemCount, 2);
  assert.equal(above.subtotalCents, 4900);
  assert.equal(above.shippingCents, 0);
  assert.equal(above.totalCents, 4900);
  assert.equal(above.freeShippingRemainingCents, 0);
  assert.equal(above.qualifiesForFreeShipping, true);
});

test("euro formatting and Dutch validation helpers work reliably", () => {
  assert.equal(formatEuroCents(3950), "€ 39,50");
  assert.equal(formatEuroCents(950), "€ 9,50");
  assert.equal(formatEuroCents(0), "€ 0,00");
  assert.equal(isValidEmail("naam@stukverdriet.com"), true);
  assert.equal(isValidEmail("ongeldig"), false);
  assert.equal(isValidPostalCode("1234 AB"), true);
  assert.equal(isValidPostalCode("1234AB"), true);
  assert.equal(isValidPostalCode("0123AB"), false);
});
