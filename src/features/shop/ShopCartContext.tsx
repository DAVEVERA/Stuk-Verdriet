"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import {
  calculateCartTotals,
  SHOP_MAX_GIFT_MESSAGE_LENGTH,
  SHOP_MAX_ITEM_QUANTITY,
  type CartTotals
} from "@/lib/shop-pricing";
import type { ShopProduct } from "@/types/content";

const CART_STORAGE_KEY = "svs-mand-v2";
const GIFT_MESSAGE_STORAGE_KEY = "svs-kaartje-v1";

export type ActiveShopDrawer = "cart" | "pdp" | "nav" | null;

export type CartEntry = {
  product: ShopProduct;
  quantity: number;
};

type ShopCartContextValue = {
  products: ShopProduct[];
  cart: Record<string, number>;
  entries: CartEntry[];
  totals: CartTotals;
  giftMessage: string;
  setGiftMessage: (value: string) => void;
  addItem: (slugOrId: string, quantity?: number) => void;
  setItemQuantity: (slugOrId: string, quantity: number) => void;
  removeItem: (slugOrId: string) => void;
  clearCart: () => void;
  activeDrawer: ActiveShopDrawer;
  quickViewProduct: ShopProduct | null;
  openCart: () => void;
  openQuickView: (slugOrId: string) => void;
  openMobileNav: () => void;
  closeDrawer: () => void;
  toastMessage: string;
  toastVisible: boolean;
  showToast: (message: string) => void;
};

const ShopCartContext = createContext<ShopCartContextValue | null>(null);

function readStoredCart(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const safe: Record<string, number> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const qty = Math.floor(Number(val));
      if (qty > 0) safe[key] = Math.min(SHOP_MAX_ITEM_QUANTITY, qty);
    }
    return safe;
  } catch {
    return {};
  }
}

export function ShopCartProvider({
  products,
  children
}: {
  products: ShopProduct[];
  children: ReactNode;
}) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  const [giftMessage, setGiftMessageState] = useState("");
  const [activeDrawer, setActiveDrawer] = useState<ActiveShopDrawer>(null);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const productByKey = useMemo(() => {
    const map = new Map<string, ShopProduct>();
    for (const product of products) {
      map.set(product.slug, product);
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      setCart(readStoredCart());
      try {
        const savedNote = window.sessionStorage.getItem(GIFT_MESSAGE_STORAGE_KEY);
        if (savedNote) setGiftMessageState(savedNote.slice(0, SHOP_MAX_GIFT_MESSAGE_LENGTH));
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    }, 0);

    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        setCart(readStoredCart());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(hydrateTimer);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, hydrated]);

  const setGiftMessage = useCallback((value: string) => {
    const trimmed = value.slice(0, SHOP_MAX_GIFT_MESSAGE_LENGTH);
    setGiftMessageState(trimmed);
    try {
      window.sessionStorage.setItem(GIFT_MESSAGE_STORAGE_KEY, trimmed);
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!activeDrawer) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveDrawer(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeDrawer]);

  const addItem = useCallback(
    (slugOrId: string, quantity = 1) => {
      const product = productByKey.get(slugOrId);
      if (!product || product.inventory_count === 0) return;

      const key = product.slug;
      setCart((prev) => {
        const current = prev[key] ?? 0;
        const maxAllowed =
          product.inventory_count !== null
            ? Math.min(SHOP_MAX_ITEM_QUANTITY, product.inventory_count)
            : SHOP_MAX_ITEM_QUANTITY;
        const nextQty = Math.min(maxAllowed, current + Math.max(1, Math.floor(quantity)));
        return { ...prev, [key]: nextQty };
      });
      showToast(`${product.title} ligt in je mand.`);
    },
    [productByKey, showToast]
  );

  const setItemQuantity = useCallback(
    (slugOrId: string, quantity: number) => {
      const product = productByKey.get(slugOrId);
      const key = product?.slug ?? slugOrId;
      const maxAllowed =
        product && product.inventory_count !== null
          ? Math.min(SHOP_MAX_ITEM_QUANTITY, product.inventory_count)
          : SHOP_MAX_ITEM_QUANTITY;

      setCart((prev) => {
        const nextQty = Math.min(maxAllowed, Math.floor(quantity));
        if (nextQty <= 0) {
          const rest = { ...prev };
          delete rest[key];
          return rest;
        }
        return { ...prev, [key]: nextQty };
      });
    },
    [productByKey]
  );

  const removeItem = useCallback((slugOrId: string) => {
    setCart((prev) => {
      const rest = { ...prev };
      delete rest[slugOrId];
      return rest;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
    setGiftMessageState("");
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
      window.sessionStorage.removeItem(GIFT_MESSAGE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const entries = useMemo<CartEntry[]>(() => {
    const list: CartEntry[] = [];
    for (const [key, quantity] of Object.entries(cart)) {
      const product = productByKey.get(key);
      if (product && quantity > 0) {
        list.push({ product, quantity });
      }
    }
    return list;
  }, [cart, productByKey]);

  const totals = useMemo(
    () =>
      calculateCartTotals(
        entries.map((entry) => ({
          unitAmountCents: entry.product.price_cents,
          quantity: entry.quantity
        }))
      ),
    [entries]
  );

  const quickViewProduct = quickViewSlug ? (productByKey.get(quickViewSlug) ?? null) : null;

  const openCart = useCallback(() => setActiveDrawer("cart"), []);
  const openMobileNav = useCallback(() => setActiveDrawer("nav"), []);
  const openQuickView = useCallback((slugOrId: string) => {
    setQuickViewSlug(slugOrId);
    setActiveDrawer("pdp");
  }, []);
  const closeDrawer = useCallback(() => setActiveDrawer(null), []);

  const value = useMemo<ShopCartContextValue>(
    () => ({
      products,
      cart,
      entries,
      totals,
      giftMessage,
      setGiftMessage,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
      activeDrawer,
      quickViewProduct,
      openCart,
      openQuickView,
      openMobileNav,
      closeDrawer,
      toastMessage,
      toastVisible,
      showToast
    }),
    [
      products,
      cart,
      entries,
      totals,
      giftMessage,
      setGiftMessage,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
      activeDrawer,
      quickViewProduct,
      openCart,
      openQuickView,
      openMobileNav,
      closeDrawer,
      toastMessage,
      toastVisible,
      showToast
    ]
  );

  return <ShopCartContext.Provider value={value}>{children}</ShopCartContext.Provider>;
}

export function useShopCart() {
  const ctx = useContext(ShopCartContext);
  if (!ctx) {
    throw new Error("useShopCart must be used within a ShopCartProvider");
  }
  return ctx;
}
