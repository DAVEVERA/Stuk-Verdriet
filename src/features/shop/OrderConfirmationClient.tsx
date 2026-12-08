"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useShopCart } from "./ShopCartContext";

export function OrderConfirmationClient() {
  const searchParams = useSearchParams();
  const { clearCart } = useShopCart();

  const orderId = searchParams.get("order");
  const status = searchParams.get("status") ?? "betaald";
  const isReservation = status === "gereserveerd";

  useEffect(() => {
    if (status === "betaald" || status === "gereserveerd") {
      clearCart();
    }
  }, [clearCart, status]);

  return (
    <div style={{ maxWidth: "60ch", display: "grid", gap: "20px" }}>
      <p className="svs-label svs-eyebrow">
        {isReservation ? "Bestelling vastgelegd" : "Bedankt voor je bestelling"}
      </p>
      <h1 className="svs-t-l">
        {isReservation ? "We hebben je aanvraag ontvangen." : "Je bestelling is ontvangen."}
      </h1>

      {orderId ? (
        <p className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
          Referentie: <strong style={{ color: "var(--ink)" }}>{orderId}</strong>
        </p>
      ) : null}

      <p className="svs-body-l" style={{ color: "var(--ink-muted)" }}>
        {isReservation
          ? "De betaalmodule (Stripe) staat in deze omgeving nog in voorbereiding, dus er is nog niets afgeschreven. Zodra de betaalkoppeling live staat ontvang je bericht, of neem direct contact op via info@stukverdriet.com."
          : "Dank je wel. Omdat we elk kaartje met de hand schrijven, versturen we je pakket binnen Nederland in twee tot vier werkdagen in een onbedrukte doos. De factuur ontvang je per e-mail."}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "8px" }}>
        <Link href="/shop" className="svs-btn">
          Terug naar de winkel
        </Link>
        <Link href="/podcast" className="svs-btn svs-btn--quiet">
          Luister de podcast
        </Link>
      </div>
    </div>
  );
}
