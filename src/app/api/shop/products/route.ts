import { NextResponse } from "next/server";
import { getPublishedShopProducts, getShopSettings } from "@/lib/shop";
import { SHOP_FREE_SHIPPING_THRESHOLD_CENTS, SHOP_SHIPPING_CENTS } from "@/lib/shop-pricing";

export async function GET() {
  const [products, settings] = await Promise.all([getPublishedShopProducts(), getShopSettings()]);

  return NextResponse.json(
    {
      products,
      settings,
      shipping: {
        standardCents: SHOP_SHIPPING_CENTS,
        freeFromCents: SHOP_FREE_SHIPPING_THRESHOLD_CENTS,
        currency: "eur"
      }
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300"
      }
    }
  );
}
