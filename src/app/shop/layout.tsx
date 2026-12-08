import type { ReactNode } from "react";
import { getPublishedShopProducts } from "@/lib/shop";
import { ShopCartProvider } from "@/features/shop/ShopCartContext";
import { ShopShell } from "@/features/shop/ShopShell";
import "./stuk-voor-stuk.css";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const products = await getPublishedShopProducts();

  return (
    <ShopCartProvider products={products}>
      <ShopShell>{children}</ShopShell>
    </ShopCartProvider>
  );
}
