"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  formatEuroCents,
  SHOP_MAX_GIFT_MESSAGE_LENGTH,
  SHOP_MAX_ITEM_QUANTITY
} from "@/lib/shop-pricing";
import type { ShopProduct } from "@/types/content";
import { useShopCart } from "./ShopCartContext";

export function ProductDetailActions({ product }: { product: ShopProduct }) {
  const router = useRouter();
  const { addItem, openCart, giftMessage, setGiftMessage } = useShopCart();
  const [quantity, setQuantity] = useState(1);

  const soldOut = product.inventory_count === 0;
  const maxQty =
    product.inventory_count !== null
      ? Math.min(SHOP_MAX_ITEM_QUANTITY, product.inventory_count)
      : SHOP_MAX_ITEM_QUANTITY;

  function handleAddToCart() {
    addItem(product.slug, quantity);
    openCart();
  }

  function handleBuyNow() {
    addItem(product.slug, quantity);
    router.push("/shop/afrekenen");
  }

  return (
    <>
      <div className="svs-pdp-actions">
        <div className="svs-field">
          <label htmlFor="pdp-gift-note">Handgeschreven kaartje (gratis, optioneel)</label>
          <textarea
            id="pdp-gift-note"
            maxLength={SHOP_MAX_GIFT_MESSAGE_LENGTH}
            placeholder="Schrijf hier je eigen woorden. Wij schrijven ze met de hand over op een kaartje."
            value={giftMessage}
            onChange={(e) => setGiftMessage(e.target.value)}
          />
          <span className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
            {giftMessage.length}/{SHOP_MAX_GIFT_MESSAGE_LENGTH} tekens · Je kunt dit ook bij het afrekenen invullen.
          </span>
        </div>

        <div className="svs-pdp-buyrow">
          <div className="svs-qty" aria-label="Aantal kiezen">
            <button
              type="button"
              disabled={soldOut || quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Aantal verminderen"
            >
              −
            </button>
            <output aria-label="Gekozen aantal">{quantity}</output>
            <button
              type="button"
              disabled={soldOut || quantity >= maxQty}
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              aria-label="Aantal verhogen"
            >
              +
            </button>
          </div>

          <button type="button" className="svs-btn" disabled={soldOut} onClick={handleAddToCart}>
            {soldOut ? "Uitverkocht" : `In de mand · ${formatEuroCents(product.price_cents * quantity)}`}
          </button>

          <button
            type="button"
            className="svs-btn svs-btn--quiet"
            disabled={soldOut}
            onClick={handleBuyNow}
          >
            Direct afrekenen
          </button>
        </div>

        <p className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
          Onbedrukte doos · Factuur alleen naar jou · Verzending € 4,95 (gratis vanaf € 45).
        </p>
      </div>

      <div className="svs-mobile-buybar" aria-label="Snel bestellen">
        <div>
          <strong style={{ display: "block", fontFamily: "var(--display)", fontSize: "15px", lineHeight: 1.2 }}>
            {product.title}
          </strong>
          <span style={{ color: "var(--accent)", fontWeight: 600, fontSize: "15px" }}>
            {formatEuroCents(product.price_cents * quantity)}
          </span>
        </div>
        <button type="button" className="svs-btn" disabled={soldOut} onClick={handleAddToCart}>
          {soldOut ? "Uitverkocht" : "In de mand"}
        </button>
      </div>
    </>
  );
}
