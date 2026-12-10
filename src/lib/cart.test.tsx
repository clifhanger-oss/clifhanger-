import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { CartDock } from "@/components/cart-dock";
import { CartProvider, buildOrderMessage } from "@/lib/cart";
import { PRODUCTS } from "@/lib/products";
import { ProductsPage } from "@/pages/catalog";

const bud = PRODUCTS.find((product) => product.name === "Bud")!;

// This jsdom setup has no localStorage — give the cart a real in-memory one.
const store = new Map<string, string>();
Object.defineProperty(window, "localStorage", {
  configurable: true,
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    clear: () => store.clear(),
  },
});

describe("cart + WhatsApp checkout", () => {
  beforeEach(() => window.localStorage.clear());

  it("writes one short line per item", () => {
    expect(buildOrderMessage([{ product: bud, qty: 2 }])).toBe(
      `Hi Cliffhanger, I'd like to order:\n1. 2x Bud (Art. ${bud.code})\nPlease confirm availability, price and delivery. Thank you!`,
    );
  });

  it("always shows the WhatsApp button, and checkout is only possible through it", () => {
    render(<CartProvider><CartDock /></CartProvider>);
    expect(screen.getByRole("link", { name: /contact us on whatsapp/i })).toHaveAttribute("href", expect.stringContaining("wa.me/"));

    fireEvent.click(screen.getByRole("button", { name: /open cart/i }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).queryByRole("link", { name: /send order on whatsapp/i })).not.toBeInTheDocument();
    expect(within(dialog).getByText(/cart is empty/i)).toBeInTheDocument();
  });

  it("adds items from the catalog and sends them as a prewritten WhatsApp message", () => {
    render(<CartProvider><ProductsPage /><CartDock /></CartProvider>);
    fireEvent.change(screen.getByRole("searchbox", { name: /search gear/i }), { target: { value: "Bud" } });

    fireEvent.click(screen.getByRole("button", { name: "Add Bud to cart" }));
    fireEvent.click(screen.getByRole("button", { name: "Add Bud to cart" }));
    expect(screen.getByRole("button", { name: /open cart, 2 items/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /open cart/i }));
    const send = within(screen.getByRole("dialog")).getByRole("link", { name: /send order on whatsapp/i });
    const text = decodeURIComponent(send.getAttribute("href")!.split("?text=")[1]);
    expect(text).toContain(`1. 2x Bud (Art. ${bud.code})`);
    expect(JSON.parse(window.localStorage.getItem("cliffhangerCart")!)).toEqual({ [bud.code]: 2 });
  });
});
