import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { ShopOrderItem } from "@/types/content";

const SIGNATURE_TOLERANCE_SECONDS = 300;

function verifyStripeSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  const parts = signatureHeader.split(",").reduce<Record<string, string[]>>((acc, item) => {
    const [key, value] = item.split("=");
    if (key && value) {
      acc[key.trim()] = [...(acc[key.trim()] ?? []), value.trim()];
    }
    return acc;
  }, {});

  const timestamp = parts.t?.[0];
  const signatures = parts.v1 ?? [];
  if (!timestamp || signatures.length === 0) return false;

  const tsNumber = Number(timestamp);
  if (!Number.isFinite(tsNumber)) return false;
  const ageSeconds = Math.abs(Math.floor(Date.now() / 1000) - tsNumber);
  if (ageSeconds > SIGNATURE_TOLERANCE_SECONDS) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");

  const expectedBuffer = Buffer.from(expected, "utf8");
  return signatures.some((sig) => {
    const sigBuffer = Buffer.from(sig, "utf8");
    return sigBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(sigBuffer, expectedBuffer);
  });
}

type StripeEvent = {
  id: string;
  type: string;
  data?: {
    object?: {
      id?: string;
      client_reference_id?: string | null;
      payment_intent?: string | null;
      customer_details?: { email?: string | null; name?: string | null } | null;
      metadata?: { order_id?: string | null } | null;
    };
  };
};

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook secret is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  if (!verifyStripeSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid Stripe signature." }, { status: 400 });
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ received: true, persisted: false });
  }

  const session = event.data?.object;
  const orderId = session?.metadata?.order_id || session?.client_reference_id || null;
  if (!orderId) {
    return NextResponse.json({ received: true, ignored: "no-order-id" });
  }

  if (event.type === "checkout.session.completed") {
    const { data: existing } = await admin
      .from("shop_orders")
      .select("id, status, items")
      .eq("id", orderId)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ received: true, ignored: "order-not-found" });
    }

    // Idempotent: do not double-decrement inventory if webhook is retried
    if (existing.status === "paid" || existing.status === "fulfilled") {
      return NextResponse.json({ received: true, duplicate: true });
    }

    await admin
      .from("shop_orders")
      .update({
        status: "paid",
        customer_email: session?.customer_details?.email ?? undefined,
        stripe_checkout_session_id: session?.id ?? undefined,
        stripe_payment_intent_id: typeof session?.payment_intent === "string" ? session.payment_intent : undefined,
        updated_at: new Date().toISOString()
      })
      .eq("id", orderId);

    const items = Array.isArray(existing.items) ? (existing.items as ShopOrderItem[]) : [];
    for (const item of items) {
      const lookupKey = item.slug || item.product_id;
      if (!lookupKey) continue;
      const { data: prod } = await admin
        .from("shop_products")
        .select("id, inventory_count")
        .or(`id.eq.${item.product_id},slug.eq.${lookupKey}`)
        .maybeSingle();

      if (prod && typeof prod.inventory_count === "number") {
        const nextCount = Math.max(0, prod.inventory_count - Math.max(1, item.quantity));
        await admin
          .from("shop_products")
          .update({ inventory_count: nextCount, updated_at: new Date().toISOString() })
          .eq("id", prod.id);
      }
    }
  } else if (event.type === "checkout.session.expired") {
    await admin
      .from("shop_orders")
      .update({ status: "cancelled", updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .eq("status", "pending");
  } else if (event.type === "checkout.session.async_payment_failed") {
    await admin
      .from("shop_orders")
      .update({ status: "failed", updated_at: new Date().toISOString() })
      .eq("id", orderId)
      .eq("status", "pending");
  }

  return NextResponse.json({ received: true });
}
