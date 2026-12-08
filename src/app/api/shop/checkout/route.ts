import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase";
import { fallbackShopProducts } from "@/lib/shop";
import {
  calculateCartTotals,
  isValidEmail,
  isValidPostalCode,
  normalizeDutchPostalCode,
  SHOP_MAX_GIFT_MESSAGE_LENGTH,
  SHOP_MAX_ITEM_QUANTITY
} from "@/lib/shop-pricing";
import type { ShopOrderItem, ShopProduct, ShopShippingAddress } from "@/types/content";

type RawCheckoutItem = {
  id?: string;
  slug?: string;
  product_id?: string;
  quantity?: number;
};

type JsonCheckoutRequest = {
  items?: RawCheckoutItem[];
  customerName?: string;
  customerEmail?: string;
  isGift?: boolean;
  giftMessage?: string;
  shippingAddress?: Partial<ShopShippingAddress>;
  idempotencyKey?: string;
};

function cleanText(value: unknown, maxLength: number): string {
  return String(value ?? "").trim().replace(/\s+/g, " ").slice(0, maxLength);
}

async function resolveCatalogProducts(admin: ReturnType<typeof createSupabaseAdminClient>): Promise<ShopProduct[]> {
  if (!admin) return fallbackShopProducts;
  const { data, error } = await admin
    .from("shop_products")
    .select("*")
    .eq("status", "published");

  if (error || !data?.length) return fallbackShopProducts;
  return data as ShopProduct[];
}

export async function POST(request: Request) {
  const origin = new URL(request.url).origin;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || origin;
  const contentType = request.headers.get("content-type") ?? "";
  const isJsonRequest = contentType.includes("application/json");

  let rawItems: RawCheckoutItem[] = [];
  let customerName = "";
  let customerEmail = "";
  let isGift = false;
  let giftMessage = "";
  let shippingAddress: ShopShippingAddress | null = null;
  let idempotencyKey = request.headers.get("idempotency-key")?.trim() || "";

  if (isJsonRequest) {
    let body: JsonCheckoutRequest;
    try {
      body = (await request.json()) as JsonCheckoutRequest;
    } catch {
      return NextResponse.json({ error: "Ongeldig verzoek. Probeer het opnieuw." }, { status: 400 });
    }

    rawItems = Array.isArray(body.items) ? body.items : [];
    customerName = cleanText(body.customerName, 120);
    customerEmail = cleanText(body.customerEmail, 254).toLowerCase();
    isGift = Boolean(body.isGift);
    giftMessage = String(body.giftMessage ?? "").trim().slice(0, SHOP_MAX_GIFT_MESSAGE_LENGTH);
    if (!idempotencyKey && body.idempotencyKey) {
      idempotencyKey = cleanText(body.idempotencyKey, 120);
    }

    if (body.shippingAddress) {
      const recipient_name = cleanText(body.shippingAddress.recipient_name, 120);
      const street = cleanText(body.shippingAddress.street, 160);
      const postal_code = normalizeDutchPostalCode(String(body.shippingAddress.postal_code ?? ""));
      const city = cleanText(body.shippingAddress.city, 100);
      const country = cleanText(body.shippingAddress.country || "Nederland", 80);

      if (!recipient_name || !street || !postal_code || !city) {
        return NextResponse.json(
          { error: "Vul alle verplichte bezorggegevens in (naam, straat + huisnummer, postcode en plaats)." },
          { status: 400 }
        );
      }
      if (!isValidPostalCode(postal_code)) {
        return NextResponse.json(
          { error: "Vul een geldige postcode in, bijvoorbeeld 1234 AB." },
          { status: 400 }
        );
      }
      shippingAddress = { recipient_name, street, postal_code, city, country };
    }

    if (!customerName) {
      return NextResponse.json({ error: "Vul je naam in." }, { status: 400 });
    }
    if (!isValidEmail(customerEmail)) {
      return NextResponse.json(
        { error: "Vul een geldig e-mailadres in zodat we de bevestiging kunnen sturen." },
        { status: 400 }
      );
    }
  } else {
    const formData = await request.formData();
    const productId = String(formData.get("product_id") ?? "").trim();
    const quantity = Number(formData.get("quantity") ?? 1);
    if (productId) {
      rawItems = [{ product_id: productId, quantity }];
    }
  }

  if (rawItems.length === 0) {
    if (isJsonRequest) {
      return NextResponse.json({ error: "Je winkelmand is nog leeg." }, { status: 400 });
    }
    return NextResponse.redirect(new URL("/shop?checkout=missing-product", siteUrl), 303);
  }

  const admin = createSupabaseAdminClient();
  const catalog = await resolveCatalogProducts(admin);
  const byIdOrSlug = new Map<string, ShopProduct>();
  for (const product of catalog) {
    byIdOrSlug.set(product.id, product);
    byIdOrSlug.set(product.slug, product);
  }
  for (const fallback of fallbackShopProducts) {
    if (!byIdOrSlug.has(fallback.slug)) {
      byIdOrSlug.set(fallback.slug, fallback);
    }
    if (!byIdOrSlug.has(fallback.id)) {
      byIdOrSlug.set(fallback.id, fallback);
    }
  }

  // Merge duplicate line items and validate inventory against authoritative catalog
  const mergedQuantities = new Map<string, { product: ShopProduct; quantity: number }>();
  for (const entry of rawItems) {
    const key = String(entry.product_id ?? entry.id ?? entry.slug ?? "").trim();
    const product = byIdOrSlug.get(key);
    if (!product) {
      if (isJsonRequest) {
        return NextResponse.json({ error: "Een gekozen product is niet meer beschikbaar." }, { status: 400 });
      }
      return NextResponse.redirect(new URL("/shop?checkout=unavailable", siteUrl), 303);
    }
    const qty = Math.max(1, Math.min(SHOP_MAX_ITEM_QUANTITY, Math.floor(Number(entry.quantity ?? 1))));
    const existing = mergedQuantities.get(product.slug);
    const nextQty = Math.min(SHOP_MAX_ITEM_QUANTITY, (existing?.quantity ?? 0) + qty);

    if (product.inventory_count !== null && product.inventory_count < nextQty) {
      const msg =
        product.inventory_count === 0
          ? `${product.title} is momenteel uitverkocht.`
          : `Van ${product.title} zijn er nog ${product.inventory_count} beschikbaar.`;
      if (isJsonRequest) {
        return NextResponse.json({ error: msg }, { status: 409 });
      }
      return NextResponse.redirect(new URL("/shop?checkout=sold-out", siteUrl), 303);
    }

    mergedQuantities.set(product.slug, { product, quantity: nextQty });
  }

  const orderItems: ShopOrderItem[] = [];
  for (const { product, quantity } of mergedQuantities.values()) {
    orderItems.push({
      product_id: product.id,
      slug: product.slug,
      title: product.title,
      quantity,
      unit_amount_cents: product.price_cents,
      currency: product.currency || "eur",
      image_url: product.image_url
    });
  }

  const totals = calculateCartTotals(
    orderItems.map((item) => ({ unitAmountCents: item.unit_amount_cents, quantity: item.quantity }))
  );

  let orderId = `SVS-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  let persistedInDb = false;

  if (admin) {
    // Idempotency guard when client retries the same checkout request
    if (idempotencyKey) {
      const { data: existingOrder } = await admin
        .from("shop_orders")
        .select("id, status, stripe_checkout_session_id")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (existingOrder?.id) {
        orderId = String(existingOrder.id);
        persistedInDb = true;
      }
    }

    if (!persistedInDb) {
      const metadata = {
        checkout_source: "stuk-voor-stuk",
        customer_name: customerName || null,
        subtotal_cents: totals.subtotalCents,
        shipping_cents: totals.shippingCents,
        is_gift: isGift,
        gift_message: giftMessage || null,
        shipping_address: shippingAddress
      };

      const insertPayload: Record<string, unknown> = {
        customer_email: customerEmail || null,
        customer_name: customerName || null,
        status: "pending",
        subtotal_cents: totals.subtotalCents,
        shipping_cents: totals.shippingCents,
        total_cents: totals.totalCents,
        currency: "eur",
        is_gift: isGift,
        gift_message: giftMessage || null,
        shipping_address: shippingAddress,
        idempotency_key: idempotencyKey || null,
        items: orderItems,
        metadata
      };

      let { data: order, error: orderError } = await admin
        .from("shop_orders")
        .insert(insertPayload)
        .select("id")
        .single();

      // Graceful fallback if the new migration columns haven't been applied to the remote DB yet
      if (orderError) {
        const legacyInsert = await admin
          .from("shop_orders")
          .insert({
            customer_email: customerEmail || null,
            status: "pending",
            total_cents: totals.totalCents,
            currency: "eur",
            items: orderItems,
            metadata
          })
          .select("id")
          .single();
        order = legacyInsert.data;
        orderError = legacyInsert.error;
      }

      if (!orderError && order?.id) {
        orderId = String(order.id);
        persistedInDb = true;
      }
    }
  }

  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    const redirectUrl = `/shop/bevestiging?order=${encodeURIComponent(orderId)}&status=gereserveerd`;
    if (isJsonRequest) {
      return NextResponse.json({
        ok: true,
        mode: "reservation",
        orderId,
        redirectUrl,
        totals,
        items: orderItems
      });
    }
    return NextResponse.redirect(new URL(redirectUrl, siteUrl), 303);
  }

  // Build Stripe Checkout Session with all cart line items + shipping
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("locale", "nl");
  body.set("success_url", `${siteUrl}/shop/bevestiging?order=${encodeURIComponent(orderId)}&status=betaald&session_id={CHECKOUT_SESSION_ID}`);
  body.set("cancel_url", `${siteUrl}/shop/afrekenen?status=geannuleerd&order=${encodeURIComponent(orderId)}`);
  body.set("client_reference_id", orderId);
  body.set("metadata[order_id]", orderId);
  body.set("metadata[is_gift]", isGift ? "true" : "false");
  if (giftMessage) {
    body.set("metadata[gift_message]", giftMessage.slice(0, 280));
  }
  if (customerEmail) {
    body.set("customer_email", customerEmail);
  }

  let lineIndex = 0;
  for (const item of orderItems) {
    const product = byIdOrSlug.get(item.slug ?? item.product_id);
    body.set(`line_items[${lineIndex}][quantity]`, String(item.quantity));
    if (product?.stripe_price_id) {
      body.set(`line_items[${lineIndex}][price]`, product.stripe_price_id);
    } else {
      body.set(`line_items[${lineIndex}][price_data][currency]`, item.currency || "eur");
      body.set(`line_items[${lineIndex}][price_data][unit_amount]`, String(item.unit_amount_cents));
      body.set(`line_items[${lineIndex}][price_data][product_data][name]`, item.title);
      if (product?.short_description) {
        body.set(`line_items[${lineIndex}][price_data][product_data][description]`, product.short_description);
      }
      if (item.image_url?.startsWith("https://")) {
        body.append(`line_items[${lineIndex}][price_data][product_data][images][]`, item.image_url);
      }
    }
    lineIndex += 1;
  }

  if (totals.shippingCents > 0) {
    body.set(`line_items[${lineIndex}][quantity]`, "1");
    body.set(`line_items[${lineIndex}][price_data][currency]`, "eur");
    body.set(`line_items[${lineIndex}][price_data][unit_amount]`, String(totals.shippingCents));
    body.set(`line_items[${lineIndex}][price_data][product_data][name]`, "Verzending binnen Nederland (onbedrukte doos)");
  }

  const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${stripeKey}`,
      "content-type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": `checkout-${idempotencyKey}` } : {})
    },
    body
  });

  const checkout = (await stripeResponse.json()) as {
    id?: string;
    url?: string;
    payment_intent?: string;
    error?: { message?: string };
  };

  if (!stripeResponse.ok || !checkout.url) {
    if (admin && persistedInDb) {
      await admin
        .from("shop_orders")
        .update({
          status: "failed",
          metadata: {
            checkout_source: "stuk-voor-stuk",
            stripe_error: checkout.error?.message ?? "checkout-session-failed"
          }
        })
        .eq("id", orderId);
    }
    if (isJsonRequest) {
      return NextResponse.json(
        { error: "De betaalsessie kon niet worden gestart. Probeer het opnieuw of mail info@stukverdriet.com." },
        { status: 502 }
      );
    }
    return NextResponse.redirect(new URL(`/shop/afrekenen?status=fout&order=${encodeURIComponent(orderId)}`, siteUrl), 303);
  }

  if (admin && persistedInDb) {
    await admin
      .from("shop_orders")
      .update({
        stripe_checkout_session_id: checkout.id ?? null,
        stripe_payment_intent_id: typeof checkout.payment_intent === "string" ? checkout.payment_intent : null
      })
      .eq("id", orderId);
  }

  if (isJsonRequest) {
    return NextResponse.json({
      ok: true,
      mode: "stripe",
      orderId,
      checkoutUrl: checkout.url,
      totals
    });
  }

  return NextResponse.redirect(checkout.url, 303);
}
