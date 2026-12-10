import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { CONTACT } from "@/lib/contact";
import { orderLine, orderWhatsAppUrl, useCart } from "@/lib/cart";

const BUTTON =
  "flex h-14 w-14 items-center justify-center border border-black bg-primary text-black shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-transform active:scale-95";

function CartDrawer() {
  const { lines, count, closeCart, setQty, remove, clear } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeCart]);

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-black/70 backdrop-blur-sm" onClick={closeCart}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-[hsl(0_0%_4%)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-border p-4">
          <h2 id="cart-title" className="font-mono text-sm font-bold uppercase tracking-widest">
            Your order <span className="text-primary">({count})</span>
          </h2>
          <button ref={closeRef} type="button" onClick={closeCart} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center border border-border text-gray-300 hover:border-primary hover:text-primary">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4">
          {lines.length === 0 ? (
            <p className="font-mono text-sm leading-relaxed text-gray-400">Your cart is empty. Add gear from any product, then send the order to us on WhatsApp.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {lines.map((line) => (
                <li key={line.product.code} className="flex gap-3 border border-border bg-black/50 p-3">
                  <img src={line.product.image} alt="" width={64} height={64} className="h-16 w-16 shrink-0 bg-black object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold uppercase leading-tight">{line.product.title ?? line.product.name}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-gray-500">Art. {line.product.code}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" aria-label={`Decrease quantity of ${line.product.name}`} onClick={() => setQty(line.product.code, line.qty - 1)} className="flex h-9 w-9 items-center justify-center border border-border hover:border-primary"><Minus className="h-4 w-4" /></button>
                      <span aria-live="polite" className="w-8 text-center font-mono text-sm">{line.qty}</span>
                      <button type="button" aria-label={`Increase quantity of ${line.product.name}`} onClick={() => setQty(line.product.code, line.qty + 1)} className="flex h-9 w-9 items-center justify-center border border-border hover:border-primary"><Plus className="h-4 w-4" /></button>
                      <button type="button" aria-label={`Remove ${line.product.name}`} onClick={() => remove(line.product.code)} className="ml-auto flex h-9 w-9 items-center justify-center text-gray-500 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-border p-4">
          {lines.length > 0 && (
            <ul className="mb-3 max-h-24 overflow-y-auto font-mono text-[11px] leading-relaxed text-gray-400" aria-label="Message preview">
              {lines.map((line) => <li key={line.product.code}>{orderLine(line)}</li>)}
            </ul>
          )}
          {lines.length > 0 ? (
            <a href={orderWhatsAppUrl(lines)} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-center gap-3 bg-primary px-4 font-sans text-base font-bold uppercase tracking-widest text-black hover:bg-white">
              <WhatsAppIcon className="h-6 w-6 shrink-0" /> Send order on WhatsApp
            </a>
          ) : (
            <span aria-disabled="true" className="flex min-h-14 cursor-not-allowed items-center justify-center gap-3 bg-primary/30 px-4 font-sans text-base font-bold uppercase tracking-widest text-black/60">
              <WhatsAppIcon className="h-6 w-6 shrink-0" /> Send order on WhatsApp
            </span>
          )}
          <p className="mt-3 font-mono text-[10px] uppercase leading-relaxed tracking-widest text-gray-500">
            Checkout is on WhatsApp — we confirm availability, price and delivery with you there.
          </p>
          {lines.length > 0 && (
            <button type="button" onClick={clear} className="mt-3 font-mono text-[10px] uppercase tracking-widest text-gray-500 underline hover:text-destructive">Clear cart</button>
          )}
        </footer>
      </section>
    </div>
  );
}

/** Floating bottom-right dock on every page: cart + WhatsApp. */
export function CartDock() {
  const { count, isOpen, openCart } = useCart();
  return (
    <>
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-3 pb-[env(safe-area-inset-bottom)]">
        <button type="button" onClick={openCart} aria-label={`Open cart, ${count} item${count === 1 ? "" : "s"}`} className={`${BUTTON} relative`}>
          <ShoppingBag className="h-6 w-6" />
          {count > 0 && <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center bg-destructive px-1 font-mono text-[11px] font-bold text-white">{count}</span>}
        </button>
        <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Contact us on WhatsApp" className={BUTTON}>
          <WhatsAppIcon className="h-7 w-7" />
        </a>
      </div>
      {isOpen && <CartDrawer />}
    </>
  );
}
