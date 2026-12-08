"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { formatEuroCents, isValidEmail } from "@/lib/shop-pricing";
import type { ShopProduct, ShopProductCategory } from "@/types/content";
import { useShopCart } from "./ShopCartContext";

type FilterKey = "all" | ShopProductCategory;

const FILTER_OPTIONS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "Alles" },
  { key: "kaarsen", label: "Geurkaarsen" },
  { key: "geschenk", label: "Rouwcadeau" },
  { key: "aandenken", label: "Aandenken" }
];

export function ShopCollectionGrid({ products }: { products: ShopProduct[] }) {
  const { addItem, openQuickView } = useShopCart();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const visibleProducts =
    activeFilter === "all"
      ? products
      : products.filter((product) => product.category === activeFilter);

  return (
    <>
      <div className="svs-filters" role="group" aria-label="Filter collectie op categorie">
        {FILTER_OPTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            className="svs-filter-chip"
            aria-pressed={activeFilter === option.key}
            onClick={() => setActiveFilter(option.key)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="svs-grid" aria-label="Producten Stuk voor Stuk">
        {visibleProducts.map((product) => {
          const soldOut = product.inventory_count === 0;
          const editionText = soldOut
            ? "Momenteel uitverkocht · wacht op volgende oplage"
            : product.edition_label || "Oplage van 50";

          return (
            <article className="svs-card" key={product.slug} id={product.slug}>
              <Link className="svs-shot" href={`/shop/${product.slug}`} aria-label={`Bekijk ${product.title}`}>
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.image_alt || product.title}
                    width={1000}
                    height={1000}
                    sizes="(max-width: 559px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  />
                ) : null}
              </Link>

              <div className="svs-card-body">
                <h3>
                  <Link href={`/shop/${product.slug}`}>{product.title}</Link>
                </h3>
                {product.subtitle ? <p className="svs-sub">{product.subtitle}</p> : null}
                <p className="svs-oplage">{editionText}</p>

                <div className="svs-card-links">
                  <button
                    type="button"
                    className="svs-detail"
                    onClick={() => openQuickView(product.slug)}
                  >
                    Meer over dit item
                  </button>
                  <Link className="svs-detail" href={`/shop/${product.slug}`}>
                    Productpagina
                  </Link>
                </div>

                <div className="svs-row">
                  <span className="svs-price">{formatEuroCents(product.price_cents)}</span>
                  <button
                    type="button"
                    className="svs-btn"
                    disabled={soldOut}
                    onClick={() => addItem(product.slug, 1)}
                  >
                    {soldOut ? "Uitverkocht" : "In de mand"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [invalidEmail, setInvalidEmail] = useState(false);
  const [statusOk, setStatusOk] = useState(false);
  const [note, setNote] = useState("We gebruiken je gegevens alleen hiervoor. Afmelden kan altijd.");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedEmail = email.trim();
    if (!isValidEmail(cleanedEmail)) {
      setInvalidEmail(true);
      setStatusOk(false);
      setNote("Vul een e-mailadres in waarop we je mogen bereiken, bijvoorbeeld naam@voorbeeld.nl.");
      return;
    }

    setInvalidEmail(false);
    setSubmitting(true);
    try {
      const response = await fetch("/api/shop/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: cleanedEmail })
      });
      const data = (await response.json()) as { ok?: boolean; message?: string; error?: string };
      if (!response.ok || !data.ok) {
        setStatusOk(false);
        setNote(data.error || "Aanmelden lukte niet. Probeer het later opnieuw.");
      } else {
        setStatusOk(true);
        setNote(data.message || "Dank je. Je hoort van ons zodra er een nieuwe oplage klaarstaat.");
        setName("");
        setEmail("");
      }
    } catch {
      setStatusOk(false);
      setNote("Geen verbinding. Controleer je internet en probeer het opnieuw.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <input
          id="su-naam"
          name="naam"
          placeholder="Je naam"
          aria-label="Je naam"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          id="su-mail"
          name="email"
          type="email"
          placeholder="je@email.nl"
          aria-label="Je e-mailadres"
          autoComplete="email"
          aria-invalid={invalidEmail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (invalidEmail) setInvalidEmail(false);
          }}
        />
        <button className="svs-btn" type="submit" disabled={submitting}>
          {submitting ? "Bezig..." : "Meld mij aan"}
        </button>
      </form>
      <p className={`svs-msg${statusOk ? " ok" : ""}`} role="status">
        {note}
      </p>
    </>
  );
}
