"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";
import { formatEuroCents, SHOP_BRAND, SHOP_FREE_SHIPPING_THRESHOLD_CENTS } from "@/lib/shop-pricing";
import { useShopCart } from "./ShopCartContext";

export function ShopShell({ children }: { children: ReactNode }) {
  const {
    entries,
    totals,
    activeDrawer,
    quickViewProduct,
    openCart,
    openMobileNav,
    closeDrawer,
    addItem,
    setItemQuantity,
    toastMessage,
    toastVisible,
    showToast
  } = useShopCart();

  const freeShippingProgress = Math.min(
    100,
    Math.round((totals.subtotalCents / SHOP_FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(SHOP_BRAND.email);
      showToast("E-mailadres gekopieerd.");
    } catch {
      showToast(`Mail ons op ${SHOP_BRAND.email}`);
    }
  }

  return (
    <div className="svs-root">
      <header className="svs-header">
        <div className="svs-wrap svs-bar">
          <Link className="svs-wordmark" href="/shop">
            <b>{SHOP_BRAND.name}</b>
            <span>{SHOP_BRAND.subtitle}</span>
          </Link>

          <nav className="svs-nav" aria-label="Hoofdmenu winkel">
            <Link href="/shop#collectie">Collectie</Link>
            <Link href="/shop#cadeau">Rouwcadeau</Link>
            <Link href="/shop#oplage">Over de oplage</Link>
            <Link href="/shop#vragen">Vragen</Link>
          </nav>

          <button
            type="button"
            className="svs-menu-btn"
            onClick={openMobileNav}
            aria-label="Menu openen"
            aria-expanded={activeDrawer === "nav"}
          >
            <Menu size={20} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="svs-cartbtn"
            onClick={openCart}
            aria-label={`Winkelmand openen, ${totals.itemCount} ${totals.itemCount === 1 ? "artikel" : "artikelen"}`}
          >
            Mand <span className="n">{totals.itemCount}</span>
          </button>
        </div>
      </header>

      <main className="svs-main" id="top">
        {children}
      </main>

      <footer className="svs-on-dark svs-footer">
        <div className="svs-wrap svs-fgrid">
          <div>
            <p
              style={{
                fontFamily: "var(--display)",
                fontWeight: 500,
                fontSize: "18px",
                letterSpacing: "0.06em",
                textTransform: "uppercase"
              }}
            >
              {SHOP_BRAND.name}
            </p>
            <p style={{ marginTop: "12px", fontSize: "15px", lineHeight: "25px", opacity: 0.82, maxWidth: "34ch" }}>
              De winkel van Stuk Verdriet — podcast en community over rouw, verlies en verbinding. Je staat er niet alleen voor.
            </p>
          </div>

          <div>
            <h4>Winkel</h4>
            <ul>
              <li><Link href="/shop#collectie">Collectie</Link></li>
              <li><Link href="/shop#cadeau">Rouwcadeau</Link></li>
              <li><Link href="/shop#oplage">Over de oplage</Link></li>
              <li><Link href="/shop#vragen">Veelgestelde vragen</Link></li>
              <li><Link href="/levering-betaling">Levering &amp; betaling</Link></li>
              <li><Link href="/retourbeleid">Retourbeleid</Link></li>
            </ul>
          </div>

          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <button type="button" className="svs-copybtn" onClick={handleCopyEmail}>
                  {SHOP_BRAND.email}
                </button>
              </li>
              <li><Link href="/podcast">Stuk Verdriet podcast</Link></li>
              <li><Link href="/community">SNAAR community</Link></li>
              <li><Link href="/algemene-voorwaarden">Algemene voorwaarden</Link></li>
              <li><Link href="/privacy">Privacyverklaring</Link></li>
            </ul>
          </div>
        </div>
        <div className="svs-wrap svs-fbot">
          <span>© 2026 Stuk voor Stuk — onderdeel van Stuk Verdriet</span>
          <span>Verdriet verdient een stem.</span>
        </div>
      </footer>

      {activeDrawer ? (
        <div className="svs-scrim" onClick={closeDrawer} aria-hidden="true" />
      ) : null}

      {activeDrawer === "nav" ? (
        <aside className="svs-panel" role="dialog" aria-modal="true" aria-label="Winkelmenu">
          <div className="svs-phead">
            <h2>Menu</h2>
            <button type="button" className="svs-x" onClick={closeDrawer} aria-label="Menu sluiten">
              ×
            </button>
          </div>
          <div className="svs-pbody">
            <ul className="svs-mobile-nav-list">
              <li><Link href="/shop#collectie" onClick={closeDrawer}>Collectie</Link></li>
              <li><Link href="/shop#cadeau" onClick={closeDrawer}>Rouwcadeau</Link></li>
              <li><Link href="/shop#oplage" onClick={closeDrawer}>Over de oplage</Link></li>
              <li><Link href="/shop#vragen" onClick={closeDrawer}>Veelgestelde vragen</Link></li>
              <li><Link href="/shop/afrekenen" onClick={closeDrawer}>Afrekenen</Link></li>
              <li><Link href="/" onClick={closeDrawer}>Naar Stuk Verdriet</Link></li>
              <li><Link href="/podcast" onClick={closeDrawer}>Podcast luisteren</Link></li>
            </ul>
          </div>
        </aside>
      ) : null}

      {activeDrawer === "cart" ? (
        <aside className="svs-panel" role="dialog" aria-modal="true" aria-label="Winkelmand">
          <div className="svs-phead">
            <h2>Jouw mand</h2>
            <button type="button" className="svs-x" onClick={closeDrawer} aria-label="Mand sluiten">
              ×
            </button>
          </div>

          <div className="svs-pbody">
            {entries.length === 0 ? (
              <p className="svs-empty">
                Je mand is nog leeg.
                <br />
                Neem rustig de tijd.
              </p>
            ) : (
              <>
                <div className="svs-shipping-meter" role="status">
                  {totals.qualifiesForFreeShipping ? (
                    <span>Je bestelling wordt gratis verzonden binnen Nederland.</span>
                  ) : (
                    <span>
                      Nog <strong>{formatEuroCents(totals.freeShippingRemainingCents)}</strong> voor gratis verzending binnen Nederland.
                    </span>
                  )}
                  <div className="svs-shipping-track" aria-hidden="true">
                    <div className="svs-shipping-fill" style={{ width: `${freeShippingProgress}%` }} />
                  </div>
                </div>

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

                <div className="svs-sum">
                  <div>
                    <span>Subtotaal</span>
                    <span>{formatEuroCents(totals.subtotalCents)}</span>
                  </div>
                  <div>
                    <span>Verzending</span>
                    <span>{totals.shippingCents ? formatEuroCents(totals.shippingCents) : "gratis"}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="svs-pfoot">
            <div className="svs-tot">
              <span>Totaal</span>
              <span>{formatEuroCents(totals.totalCents)}</span>
            </div>
            {entries.length > 0 ? (
              <Link href="/shop/afrekenen" className="svs-btn" onClick={closeDrawer}>
                Naar afrekenen
              </Link>
            ) : (
              <button type="button" className="svs-btn" disabled>
                Afrekenen
              </button>
            )}
            <p className="svs-body-s" style={{ color: "var(--ink-muted)", margin: 0 }}>
              Verzending binnen Nederland € 4,95 — gratis vanaf € 45.
            </p>
          </div>
        </aside>
      ) : null}

      {activeDrawer === "pdp" && quickViewProduct ? (
        <aside className="svs-panel" role="dialog" aria-modal="true" aria-label={`Productinformatie ${quickViewProduct.title}`}>
          <div className="svs-phead">
            <h2>{quickViewProduct.title}</h2>
            <button type="button" className="svs-x" onClick={closeDrawer} aria-label="Product sluiten">
              ×
            </button>
          </div>

          <div className="svs-pbody svs-pdp">
            <div className="svs-shot">
              {quickViewProduct.image_url ? (
                <Image
                  src={quickViewProduct.image_url}
                  alt={quickViewProduct.image_alt || quickViewProduct.title}
                  width={1000}
                  height={1000}
                />
              ) : null}
            </div>
            <h3>{quickViewProduct.title}</h3>
            {quickViewProduct.subtitle ? (
              <p className="svs-body-s" style={{ color: "var(--ink-muted)" }}>
                {quickViewProduct.subtitle}
              </p>
            ) : null}
            <p className="svs-price">{formatEuroCents(quickViewProduct.price_cents)}</p>
            {quickViewProduct.description ? (
              <p className="svs-lang">{quickViewProduct.description}</p>
            ) : null}

            {quickViewProduct.specs && quickViewProduct.specs.length > 0 ? (
              <dl className="svs-specs">
                {quickViewProduct.specs.map((spec) => (
                  <div key={spec.label} style={{ display: "contents" }}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div style={{ marginTop: "20px" }}>
              <Link href={`/shop/${quickViewProduct.slug}`} className="svs-detail" onClick={closeDrawer}>
                Open volledige productpagina
              </Link>
            </div>
          </div>

          <div className="svs-pfoot">
            <button
              type="button"
              className="svs-btn"
              disabled={quickViewProduct.inventory_count === 0}
              onClick={() => {
                addItem(quickViewProduct.slug, 1);
                closeDrawer();
              }}
            >
              {quickViewProduct.inventory_count === 0 ? "Uitverkocht" : "In de mand"}
            </button>
          </div>
        </aside>
      ) : null}

      <div className={`svs-toast${toastVisible ? " on" : ""}`} role="status" aria-live="polite">
        {toastMessage}
      </div>
    </div>
  );
}
