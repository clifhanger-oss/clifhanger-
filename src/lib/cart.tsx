import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PRODUCTS, type Product } from "@/lib/products";
import { CONTACT } from "@/lib/contact";

const STORAGE_KEY = "cliffhangerCart";
const MAX_QTY = 99;

export type CartLine = { product: Product; qty: number };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (product: Product) => void;
  setQty: (code: string, qty: number) => void;
  remove: (code: string) => void;
  clear: () => void;
};

// Outside a provider (e.g. isolated component tests) the cart is an inert, empty no-op.
const noop = () => {};
const CartContext = createContext<CartContextValue>({
  lines: [],
  count: 0,
  isOpen: false,
  openCart: noop,
  closeCart: noop,
  add: noop,
  setQty: noop,
  remove: noop,
  clear: noop,
});

const BY_CODE = new Map(PRODUCTS.map((product) => [product.code, product]));

function load(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const clean: Record<string, number> = {};
    for (const [code, qty] of Object.entries(parsed as Record<string, unknown>)) {
      if (BY_CODE.has(code) && typeof qty === "number" && qty > 0) clean[code] = Math.min(MAX_QTY, Math.floor(qty));
    }
    return clean;
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState<Record<string, number>>(load);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      /* private mode / storage blocked — the cart still works for this visit */
    }
  }, [quantities]);

  const add = useCallback((product: Product) => {
    setQuantities((current) => ({ ...current, [product.code]: Math.min(MAX_QTY, (current[product.code] ?? 0) + 1) }));
  }, []);
  const setQty = useCallback((code: string, qty: number) => {
    setQuantities((current) => {
      const next = { ...current };
      if (qty <= 0) delete next[code];
      else next[code] = Math.min(MAX_QTY, qty);
      return next;
    });
  }, []);
  const remove = useCallback((code: string) => setQty(code, 0), [setQty]);
  const clear = useCallback(() => setQuantities({}), []);
  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const lines = Object.entries(quantities).flatMap(([code, qty]) => {
      const product = BY_CODE.get(code);
      return product ? [{ product, qty }] : [];
    });
    return { lines, count: lines.reduce((sum, line) => sum + line.qty, 0), isOpen, openCart, closeCart, add, setQty, remove, clear };
  }, [quantities, isOpen, openCart, closeCart, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

/** One short, prewritten line per item, e.g. "2x Bud (Art. 71762)". */
export function orderLine({ product, qty }: CartLine) {
  return `${qty}x ${product.title ?? product.name} (Art. ${product.code})`;
}

export function buildOrderMessage(lines: CartLine[]) {
  const items = lines.map((line, index) => `${index + 1}. ${orderLine(line)}`).join("\n");
  return `Hi Cliffhanger, I'd like to order:\n${items}\nPlease confirm availability, price and delivery. Thank you!`;
}

export function orderWhatsAppUrl(lines: CartLine[]) {
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(buildOrderMessage(lines))}`;
}
