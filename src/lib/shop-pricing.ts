export const SHOP_BRAND = {
  name: "Stuk voor Stuk",
  subtitle: "De winkel van Stuk Verdriet",
  slogan: "Stuk voor stuk bijzonder.",
  headline: "Stukje bij beetje van betekenis.",
  email: "info@stukverdriet.com",
  podcastUrl: "https://stukverdriet.com",
  storeUrl: "https://www.stukverdriet.com/shop"
} as const;

export const SHOP_SHIPPING_CENTS = 495;
export const SHOP_FREE_SHIPPING_THRESHOLD_CENTS = 4500;
export const SHOP_MAX_ITEM_QUANTITY = 10;
export const SHOP_MAX_GIFT_MESSAGE_LENGTH = 280;

export type PricedLineItem = {
  unitAmountCents: number;
  quantity: number;
};

export type CartTotals = {
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  freeShippingRemainingCents: number;
  qualifiesForFreeShipping: boolean;
};

export function calculateShippingCents(subtotalCents: number): number {
  if (subtotalCents <= 0) return 0;
  return subtotalCents >= SHOP_FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHOP_SHIPPING_CENTS;
}

export function calculateCartTotals(items: PricedLineItem[]): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.min(SHOP_MAX_ITEM_QUANTITY, Math.floor(item.quantity)));
    if (qty <= 0 || item.unitAmountCents < 0) continue;
    itemCount += qty;
    subtotalCents += item.unitAmountCents * qty;
  }

  const shippingCents = calculateShippingCents(subtotalCents);
  const totalCents = subtotalCents + shippingCents;
  const freeShippingRemainingCents = Math.max(0, SHOP_FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents);

  return {
    itemCount,
    subtotalCents,
    shippingCents,
    totalCents,
    freeShippingRemainingCents,
    qualifiesForFreeShipping: subtotalCents >= SHOP_FREE_SHIPPING_THRESHOLD_CENTS
  };
}

export function formatEuroCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return `€ ${(safeCents / 100).toFixed(2).replace(".", ",")}`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function normalizeDutchPostalCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, " ");
}

export function isValidPostalCode(value: string): boolean {
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, "");
  return /^[1-9][0-9]{3}[A-Z]{2}$/.test(cleaned) || /^[0-9]{4,6}$/.test(cleaned);
}
