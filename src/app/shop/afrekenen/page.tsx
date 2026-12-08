import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutFormClient } from "@/features/shop/CheckoutFormClient";
import { SHOP_BRAND } from "@/lib/shop";

export const metadata: Metadata = {
  title: `Afrekenen — ${SHOP_BRAND.name}`,
  description: "Rond je bestelling bij Stuk voor Stuk rustig af, eventueel met een handgeschreven kaartje.",
  robots: { index: false, follow: false }
};

export default function ShopCheckoutPage() {
  return (
    <section className="svs-sec">
      <div className="svs-wrap">
        <nav className="svs-breadcrumb" aria-label="Kruimelpad">
          <Link href="/shop">{SHOP_BRAND.name}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Afrekenen</span>
        </nav>

        <div style={{ marginBottom: "32px" }}>
          <p className="svs-label svs-eyebrow">Afrekenen</p>
          <h1 className="svs-t-l">Rustig afronden</h1>
        </div>

        <Suspense fallback={<p className="svs-lede">Besteloverzicht laden...</p>}>
          <CheckoutFormClient />
        </Suspense>
      </div>
    </section>
  );
}
