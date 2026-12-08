import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmationClient } from "@/features/shop/OrderConfirmationClient";
import { SHOP_BRAND } from "@/lib/shop";

export const metadata: Metadata = {
  title: `Bevestiging — ${SHOP_BRAND.name}`,
  description: "Bevestiging van je bestelling bij Stuk voor Stuk.",
  robots: { index: false, follow: false }
};

export default function ShopConfirmationPage() {
  return (
    <section className="svs-sec">
      <div className="svs-wrap">
        <Suspense fallback={<p className="svs-lede">Bevestiging laden...</p>}>
          <OrderConfirmationClient />
        </Suspense>
      </div>
    </section>
  );
}
