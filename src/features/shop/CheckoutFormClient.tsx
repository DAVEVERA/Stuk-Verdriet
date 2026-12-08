"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  formatEuroCents,
  isValidEmail,
  isValidPostalCode,
  SHOP_MAX_GIFT_MESSAGE_LENGTH
} from "@/lib/shop-pricing";
import { useShopCart } from "./ShopCartContext";

function createIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `svs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutFormClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { entries, totals, setItemQuantity, giftMessage, setGiftMessage } = useShopCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const idempotencyKey = useMemo(() => createIdempotencyKey(), []);

  const returnedStatus = searchParams.get("status");

  if (entries.length === 0) {
    return (
      <div className="svs-empty" style={{ paddingBlock: "48px" }}>
        <p>Je winkelmand is nog leeg.</p>
        <p style={{ marginTop: "8px" }}>Kies eerst een item uit de collectie.</p>
        <div style={{ marginTop: "24px" }}>
          <Link href="/shop#collectie" className="svs-btn">
            Bekijk de collectie
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const trimmedRecipient = (isGift ? recipientName : recipientName || customerName).trim();
    const trimmedStreet = street.trim();
    const trimmedPostal = postalCode.trim();
    const trimmedCity = city.trim();

    if (!trimmedName) {
      setErrorMessage("Vul je eigen naam in.");
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setErrorMessage("Vul een geldig e-mailadres in voor je orderbevestiging en factuur.");
      return;
    }
    if (!trimmedRecipient || !trimmedStreet || !trimmedPostal || !trimmedCity) {
      setErrorMessage("Vul alle verplichte bezorggegevens in.");
      return;
    }
    if (!isValidPostalCode(trimmedPostal)) {
      setErrorMessage("Vul een geldige postcode in, bijvoorbeeld 1234 AB.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/shop/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": idempotencyKey
        },
        body: JSON.stringify({
          items: entries.map((entry) => ({
            product_id: entry.product.id,
            slug: entry.product.slug,
            quantity: entry.quantity
          })),
          customerName: trimmedName,
          customerEmail: trimmedEmail,
          isGift,
          giftMessage: giftMessage.trim(),
          shippingAddress: {
            recipient_name: trimmedRecipient,
            street: trimmedStreet,
            postal_code: trimmedPostal,
            city: trimmedCity,
            country: "Nederland"
          },
          idempotencyKey
        })
      });

      const data = (await response.json()) as {
        ok?: boolean;
        mode?: "stripe" | "reservation";
        checkoutUrl?: string;
        redirectUrl?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setErrorMessage(data.error || "Er ging iets mis bij het starten van je bestelling.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "stripe" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      router.push(data.redirectUrl || "/shop/bevestiging?status=gereserveerd");
    } catch {
      setErrorMessage("Geen verbinding. Controleer je internet en probeer het opnieuw.");
      setSubmitting(false);
    }
  }

  return (
    <div className="svs-checkout-grid">
      <form onSubmit={handleSubmit} noValidate>
        {returnedStatus === "geannuleerd" ? (
          <div className="svs-alert" role="status" style={{ marginBottom: "24px" }}>
            Je betaling is geannuleerd. Je mand is bewaard — neem rustig de tijd om het opnieuw te proberen.
          </div>
        ) : null}

        {returnedStatus === "fout" ? (
          <div className="svs-alert" role="alert" style={{ marginBottom: "24px" }}>
            De betaalsessie kon niet worden afgerond. Probeer het opnieuw of mail ons op info@stukverdriet.com.
          </div>
        ) : null}

        {errorMessage ? (
          <div className="svs-alert" role="alert" style={{ marginBottom: "24px" }}>
            {errorMessage}
          </div>
        ) : null}

        <div className="svs-form-section">
          <h2 className="svs-t-s">1. Jouw gegevens</h2>
          <p className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
            De bevestiging en factuur gaan altijd alleen naar jou, nooit mee in de doos.
          </p>
          <div className="svs-field-grid svs-field-grid--two">
            <div className="svs-field">
              <label htmlFor="co-name">Jouw naam</label>
              <input
                id="co-name"
                name="customerName"
                autoComplete="name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="svs-field">
              <label htmlFor="co-email">E-mailadres</label>
              <input
                id="co-email"
                name="customerEmail"
                type="email"
                autoComplete="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="svs-form-section">
          <h2 className="svs-t-s">2. Bezorgadres</h2>

          <label className="svs-checkbox-row" htmlFor="co-gift">
            <input
              id="co-gift"
              type="checkbox"
              checked={isGift}
              onChange={(e) => setIsGift(e.target.checked)}
            />
            <span>
              <strong>Rechtstreeks als rouwcadeau bezorgen</strong>
              <br />
              <span className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
                Vul hieronder het adres van de ontvanger in. We versturen in een onbedrukte doos zonder factuur.
              </span>
            </span>
          </label>

          <div className="svs-field">
            <label htmlFor="co-recipient">
              {isGift ? "Naam van de ontvanger" : "Naam op het pakket"}
            </label>
            <input
              id="co-recipient"
              name="recipientName"
              placeholder={isGift ? "Voor- en achternaam ontvanger" : customerName || "Voor- en achternaam"}
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
          </div>

          <div className="svs-field">
            <label htmlFor="co-street">Straat en huisnummer</label>
            <input
              id="co-street"
              name="street"
              autoComplete="street-address"
              required
              value={street}
              onChange={(e) => setStreet(e.target.value)}
            />
          </div>

          <div className="svs-field-grid svs-field-grid--two">
            <div className="svs-field">
              <label htmlFor="co-postal">Postcode</label>
              <input
                id="co-postal"
                name="postalCode"
                autoComplete="postal-code"
                placeholder="1234 AB"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </div>
            <div className="svs-field">
              <label htmlFor="co-city">Plaats</label>
              <input
                id="co-city"
                name="city"
                autoComplete="address-level2"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="svs-form-section">
          <h2 className="svs-t-s">3. Handgeschreven kaartje (gratis)</h2>
          <div className="svs-field">
            <label htmlFor="co-gift-message">Jouw boodschap (optioneel)</label>
            <textarea
              id="co-gift-message"
              maxLength={SHOP_MAX_GIFT_MESSAGE_LENGTH}
              placeholder="Schrijf hier je eigen woorden; wij schrijven ze met de hand over op het kaartje. Laat leeg als je geen kaartje wilt."
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
            />
            <span className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
              {giftMessage.length}/{SHOP_MAX_GIFT_MESSAGE_LENGTH} tekens · Jouw naam blijft erop staan als je die erbij zet.
            </span>
          </div>
        </div>

        <div className="svs-form-section">
          <button type="submit" className="svs-btn" disabled={submitting} style={{ width: "100%" }}>
            {submitting ? "Bestelling voorbereiden..." : `Bestelling plaatsen · ${formatEuroCents(totals.totalCents)}`}
          </button>
          <p className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
            Door te bestellen ga je akkoord met onze{" "}
            <Link href="/algemene-voorwaarden">algemene voorwaarden</Link> en het{" "}
            <Link href="/retourbeleid">retourbeleid</Link>. Binnen Nederland verzenden we in 2 tot 4 werkdagen.
          </p>
        </div>
      </form>

      <aside className="svs-summary-box" aria-label="Overzicht van je bestelling">
        <h2 className="svs-t-s">Jouw overzicht</h2>

        <div>
          {entries.map(({ product, quantity }) => (
            <div className="svs-li" key={product.slug}>
              <div className="svs-shot">
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.image_alt || product.title}
                    width={64}
                    height={64}
                  />
                ) : null}
              </div>
              <div>
                <b>{product.title}</b>
                <span className="svs-per">{formatEuroCents(product.price_cents)} per stuk</span>
                <div className="svs-qty">
                  <button
                    type="button"
                    onClick={() => setItemQuantity(product.slug, quantity - 1)}
                    aria-label={`Eén minder ${product.title}`}
                  >
                    −
                  </button>
                  <output aria-label={`Aantal ${product.title}`}>{quantity}</output>
                  <button
                    type="button"
                    onClick={() => setItemQuantity(product.slug, quantity + 1)}
                    aria-label={`Eén meer ${product.title}`}
                  >
                    +
                  </button>
                </div>
              </div>
              <span className="svs-amt">{formatEuroCents(product.price_cents * quantity)}</span>
            </div>
          ))}
        </div>

        <div className="svs-sum" style={{ paddingTop: 0 }}>
          <div>
            <span>Subtotaal</span>
            <span>{formatEuroCents(totals.subtotalCents)}</span>
          </div>
          <div>
            <span>Verzending (NL, onbedrukte doos)</span>
            <span>{totals.shippingCents ? formatEuroCents(totals.shippingCents) : "gratis"}</span>
          </div>
          <div>
            <span>Handgeschreven kaartje</span>
            <span>gratis</span>
          </div>
          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: "12px",
              marginTop: "6px",
              color: "var(--ink)",
              fontWeight: 600,
              fontSize: "17px",
              fontFamily: "var(--display)"
            }}
          >
            <span>Totaal</span>
            <span>{formatEuroCents(totals.totalCents)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
