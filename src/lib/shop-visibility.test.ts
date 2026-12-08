import assert from "node:assert/strict";
import test from "node:test";
import { isHiddenShopPath } from "./shop-visibility.ts";

test("Stuk voor Stuk storefront, checkout and shop legal routes are live while internal memos stay hidden", () => {
  for (const pathname of [
    "/shop",
    "/shop/trio-keramiek",
    "/shop/afrekenen",
    "/shop/bevestiging",
    "/api/shop/checkout",
    "/api/shop/waitlist",
    "/api/shop/products",
    "/retourbeleid",
    "/levering-betaling",
    "/",
    "/admin",
    "/community",
    "/privacy",
    "/bedrijfsgegevens"
  ]) {
    assert.equal(isHiddenShopPath(pathname), false, pathname);
  }

  assert.equal(isHiddenShopPath("/juridisch-memorandum-webshop"), true);
});
