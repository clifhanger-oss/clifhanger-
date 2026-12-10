import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "wouter";
import { ArrowLeft, ArrowRight, Check, ChevronDown, LayoutGrid, MessageCircle, ShoppingBag } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { ColorGallery } from "@/components/color-gallery";
import { useCart } from "@/lib/cart";
import {
  CATEGORY_ORDER,
  PRODUCTS,
  type Product,
} from "@/lib/products";
import {
  categorySlug,
  getCategoryBySlug,
  getProductBySlug,
  productSlug,
  productsInCategory,
  SITE_URL,
} from "@/lib/catalog";
import { useSEO } from "@/lib/use-seo";

const wordmark = "/logo-wordmark.webp";

function JsonLd({ value }: { value: object }) {
  useEffect(() => {
    const id = "route-jsonld";
    let script = document.getElementById(id) as HTMLScriptElement | null;
    const schemaId = "@id" in value ? value["@id"] : undefined;
    const alreadyPrerendered = schemaId && [...document.querySelectorAll('script[type="application/ld+json"]')]
      .some((existing) => {
        try {
          return JSON.parse(existing.textContent ?? "{}")["@id"] === schemaId;
        } catch {
          return false;
        }
      });
    if (alreadyPrerendered) return;
    if (!script) {
      script = document.createElement("script");
      script.id = id;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(value);
    return () => script?.remove();
  }, [value]);
  return null;
}

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-primary selection:text-black">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-primary focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-black">Skip to content</a>
      <header className="sticky top-0 z-50 flex items-center justify-between gap-4 border-b border-border bg-black/90 backdrop-blur-md px-4 md:px-8 py-4">
        <Link href="/" className="flex min-h-11 items-center"><img src={wordmark} alt="Cliffhanger" width={812} height={184} className="h-6 md:h-7 w-auto object-contain" /></Link>
        <Link href="/products" className="inline-flex min-h-11 items-center px-2 font-mono text-[11px] uppercase tracking-widest text-gray-300 hover:text-primary transition-colors">Browse all gear</Link>
      </header>
      {children}
      <footer className="border-t border-border px-6 py-8 text-center font-mono text-[10px] uppercase tracking-widest text-gray-500">
        <Link href="/partners" className="hover:text-primary">Official partners</Link><span className="mx-3">/</span><Link href="/contact" className="hover:text-primary">Contact Cliffhanger</Link>
      </footer>
    </div>
  );
}

function AddToCartButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onClick={() => {
        add(product);
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1500);
      }}
      aria-label={`Add ${product.name} to cart`}
      className={
        compact
          ? `flex min-h-11 w-full items-center justify-center gap-2 border-t border-border font-mono text-[10px] uppercase tracking-widest transition-colors sm:text-[11px] ${added ? "bg-primary text-black" : "text-gray-200 hover:bg-primary hover:text-black"}`
          : `inline-flex items-center gap-3 border px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest transition-colors ${added ? "border-primary bg-primary text-black" : "border-primary text-primary hover:bg-primary hover:text-black"}`
      }
    >
      {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
      <span aria-live="polite">{added ? "Added" : "Add to cart"}</span>
    </button>
  );
}

function ProductCard({ product }: { product: Product }) {
  const href = `/products/${productSlug(product)}`;
  const hasGallery = !!(product.colorImages && product.colorImages.length > 1);

  const imageBlock = (
    <div className="aspect-square bg-black p-3 sm:p-6">
      {hasGallery ? (
        <ColorGallery images={product.colorImages!} productName={product.name} compact />
      ) : (
        <img
          src={product.image}
          alt={`${product.name} climbing gear`}
          width={720}
          height={720}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain group-hover:scale-105 transition-transform"
        />
      )}
    </div>
  );

  const detailsFooter = (
    <div className="flex flex-1 flex-col border-t border-border p-2.5 sm:p-5">
      <p className="truncate font-mono text-[9px] uppercase tracking-wider text-primary sm:text-[10px] sm:tracking-widest">{product.category}</p>
      <h2 className="mt-1 line-clamp-2 text-sm font-bold uppercase leading-tight tracking-tight sm:mt-2 sm:text-xl">{product.name}</h2>
      <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-gray-400 sm:mt-3 sm:line-clamp-3 sm:text-xs">{product.description}</p>
      <p className="mt-auto truncate pt-2 font-mono text-[10px] text-gray-500 sm:pt-3 sm:text-xs">{product.certification ?? product.rating}</p>
      <span className="mt-3 hidden items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-gray-300 group-hover:text-primary sm:inline-flex">
        Product details <ArrowRight className="h-3.5 w-3.5" />
      </span>
    </div>
  );

  // The image is its own region (the color gallery's dot indicators are
  // buttons, and a button inside an anchor is invalid/inaccessible), the footer
  // is the product link, and "Add to cart" sits below as a sibling button.
  return (
    <div className="group flex flex-col overflow-hidden border border-border bg-[hsl(0_0%_4%)] hover:border-primary transition-colors">
      {hasGallery ? imageBlock : <Link href={href} className="block">{imageBlock}</Link>}
      <Link href={href} className="contents">
        {detailsFooter}
      </Link>
      <AddToCartButton product={product} compact />
    </div>
  );
}

function CategorySwitcher({ activeCategory }: { activeCategory?: string }) {
  const [open, setOpen] = useState(false);
  const categories = CATEGORY_ORDER.filter((category) => productsInCategory(category).length);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const chip = (active: boolean) =>
    `flex min-h-11 items-center justify-between gap-2 border px-3 py-2 font-mono text-[11px] uppercase tracking-wide transition-colors sm:px-4 ${active ? "border-primary bg-primary text-black" : "border-border text-gray-300 hover:border-primary hover:text-primary"}`;
  const count = (active: boolean) => (active ? "text-black/60" : "text-gray-500");

  // Phones: one slim sticky bar ("Category: Helmets v") that opens a 2-column
  // tap grid — every category visible at once, no sideways swiping. sm+: the
  // same links as an inline wrapping row. The links are real anchors in the
  // DOM in every state (only hidden with CSS), so the URLs and crawlable
  // internal linking are identical to before.
  return (
    <nav aria-label="Switch product category" className="sticky top-[57px] z-40 mt-6 -mx-3 border-y border-border bg-black/95 shadow-[0_8px_18px_hsl(0_0%_0%/0.6)] backdrop-blur-md sm:top-[65px] sm:mx-0 sm:py-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="category-list"
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-14 w-full items-center justify-between gap-3 bg-primary px-4 text-left font-mono text-xs font-bold uppercase tracking-widest text-black active:bg-white sm:hidden"
      >
        <span className="flex min-w-0 items-center gap-3">
          <LayoutGrid aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span className="min-w-0">
            <span className="block text-[9px] font-normal tracking-[0.2em] text-black/60">Shop by category</span>
            <span className="block truncate">{activeCategory ?? "All gear"}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 border-2 border-black px-2.5 py-1.5 text-[10px]">
          {open ? "Close" : "Change"}
          <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      <ul
        id="category-list"
        className={`${open ? "grid" : "hidden"} absolute inset-x-0 top-full max-h-[65vh] grid-cols-2 gap-2 overflow-y-auto border-b-4 border-primary bg-black p-3 shadow-[0_18px_28px_hsl(0_0%_0%/0.7)] sm:static sm:flex sm:max-h-none sm:flex-wrap sm:overflow-visible sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none`}
      >
        <li className="col-span-2 sm:col-span-1">
          <Link href="/products" onClick={() => setOpen(false)} aria-current={!activeCategory ? "page" : undefined} className={chip(!activeCategory)}>
            <span>All gear</span><span className={count(!activeCategory)}>{PRODUCTS.length}</span>
          </Link>
        </li>
        {categories.map((category) => {
          const active = category === activeCategory;
          return (
            <li key={category}>
              <Link href={`/categories/${categorySlug(category)}`} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`${chip(active)} h-full`}>
                <span className="leading-tight">{category}</span><span className={count(active)}>{productsInCategory(category).length}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return PRODUCTS;
    return PRODUCTS.filter((product) =>
      [product.name, product.title, product.category, product.description, ...product.features]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query]);

  const updateQuery = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  useSEO({ title: "Climbing Equipment & Outdoor Gear | Cliffhanger", description: `Browse ${PRODUCTS.length} climbing products in Lebanon: ropes, carabiners, belay devices, helmets, shoes and certified outdoor gear.`, path: "/products" });
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE_URL}/products#webpage`, name: "Cliffhanger climbing equipment catalog", url: `${SITE_URL}/products`, mainEntity: { "@type": "ItemList", numberOfItems: PRODUCTS.length, itemListElement: PRODUCTS.map((product, position) => ({ "@type": "ListItem", position: position + 1, url: `${SITE_URL}/products/${productSlug(product)}`, name: product.name })) } };
  return <Layout><JsonLd value={schema} /><main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-16 md:py-24"><p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">Cliffhanger catalog</p><h1 className="mt-3 text-3xl font-bold uppercase tracking-tighter sm:mt-4 sm:text-5xl md:text-7xl">Climbing equipment<br />& outdoor gear</h1><p className="mt-7 max-w-3xl font-mono text-sm leading-relaxed text-gray-300">Browse {PRODUCTS.length} certified climbing and outdoor products selected for climbers in Lebanon. Choose a category or open any product for specifications and an enquiry link.</p><CategorySwitcher /><div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><label className="flex max-w-md flex-1 flex-col gap-2 font-mono text-xs uppercase tracking-widest text-gray-300">Search gear<input type="search" value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="e.g. rope, helmet, belay" className="min-h-11 border border-border bg-black px-4 font-mono text-sm normal-case tracking-normal text-white placeholder:text-gray-500 focus:border-primary" /></label><p role="status" aria-live="polite" className="font-mono text-xs uppercase tracking-widest text-primary">Showing {filteredProducts.length} of {PRODUCTS.length} products</p></div><div className="mt-10 grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>{filteredProducts.length === 0 && <p className="mt-10 border border-border p-6 font-mono text-sm text-gray-300">No gear matches “{query}”. Try a product type, category, or feature.</p>}</main></Layout>;
}

export function CategoryPage({ slug }: { slug: string }) {
  const category = getCategoryBySlug(slug);
  const products = category ? productsInCategory(category) : [];
  useSEO({ title: category ? `${category} | Climbing Gear | Cliffhanger` : "Category Not Found | Cliffhanger", description: category ? `Browse ${products.length} ${category.toLowerCase()} products from Cliffhanger, Lebanon's climbing equipment specialist.` : "This product category could not be found.", path: `/categories/${slug}`, noindex: !category });
  if (!category) return <Layout><main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-24"><h1 className="text-4xl font-bold uppercase">Category not found</h1><Link href="/products" className="mt-8 inline-flex items-center gap-2 text-primary"><ArrowLeft className="h-4 w-4" /> Browse catalog</Link></main></Layout>;
  const schema = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE_URL}/categories/${slug}#webpage`, name: `${category} | Cliffhanger`, url: `${SITE_URL}/categories/${slug}`, mainEntity: { "@type": "ItemList", numberOfItems: products.length, itemListElement: products.map((product, position) => ({ "@type": "ListItem", position: position + 1, url: `${SITE_URL}/products/${productSlug(product)}`, name: product.name })) } };
  return <Layout><JsonLd value={schema} /><main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-16 md:py-24"><Link href="/products" className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-widest text-gray-400 hover:text-primary"><ArrowLeft className="h-4 w-4" /> All gear</Link><p className="mt-10 font-mono text-xs uppercase tracking-[0.25em] text-primary">Cliffhanger category</p><h1 className="mt-3 text-3xl font-bold uppercase tracking-tighter sm:mt-4 sm:text-5xl md:text-7xl">{category}</h1><p role="status" aria-live="polite" className="mt-6 max-w-2xl font-mono text-sm leading-relaxed text-gray-300">Showing {products.length} {category.toLowerCase()} products. Review each product page for its manufacturer specifications, certification details, and availability enquiry.</p><CategorySwitcher activeCategory={category} /><div className="mt-14 grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div></main></Layout>;
}

export function ProductPage({ slug }: { slug: string }) {
  const product = getProductBySlug(slug);
  const title = product?.title ?? product?.name;
  useSEO({
    title: product ? `${title} ${product.category} | Cliffhanger` : "Product Not Found | Cliffhanger",
    description: product ? `${title}: ${product.description}`.slice(0, 155) : "This product could not be found.",
    path: `/products/${slug}`,
    noindex: !product,
  });

  if (!product || !title) {
    return (
      <Layout>
        <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-6 py-24">
          <h1 className="text-4xl font-bold uppercase">Product not found</h1>
          <Link href="/products" className="mt-8 inline-flex items-center gap-2 text-primary">
            <ArrowLeft className="h-4 w-4" /> Browse catalog
          </Link>
        </main>
      </Layout>
    );
  }

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE_URL}/products/${slug}#product`,
    name: title,
    sku: product.code,
    category: product.category,
    description: product.description,
    image: `${SITE_URL}${product.image}`,
    additionalProperty: [
      ...product.specs.map((spec) => ({ "@type": "PropertyValue", name: spec.label, value: spec.value })),
      ...(product.certification ? [{ "@type": "PropertyValue", name: "Certification", value: product.certification }] : []),
    ],
    seller: { "@id": `${SITE_URL}/#organization` },
  };
  const waHref = `${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi Cliffhanger, I'm interested in the ${title}. Is it available?`)}`;
  const hasGallery = !!(product.colorImages && product.colorImages.length > 1);

  return (
    <Layout>
      <JsonLd value={schema} />
      <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        <nav aria-label="Breadcrumb" className="font-mono text-xs uppercase tracking-widest text-gray-400">
          <Link href="/products" className="hover:text-primary">Gear</Link>
          <span className="mx-2">/</span>
          <Link href={`/categories/${categorySlug(product.category)}`} className="hover:text-primary">{product.category}</Link>
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <div className="relative aspect-square border border-border bg-[hsl(0_0%_4%)] p-8">
            {hasGallery ? (
              <ColorGallery images={product.colorImages!} productName={title} />
            ) : (
              <img src={product.image} alt={`${title} — ${product.category}`} width={900} height={900} className="h-full w-full object-contain" />
            )}
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
              <span className="border border-primary bg-black/60 px-2 py-1 text-primary">{product.status}</span>
              {product.articleNo && <span className="border border-border bg-black/60 px-2 py-1 text-gray-400">Art. {product.articleNo}</span>}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">{product.category}</p>
            <h1 className="mt-3 text-5xl font-bold uppercase tracking-tighter md:text-6xl">{title}</h1>
            <p className="mt-6 font-mono text-sm leading-relaxed text-gray-300">{product.description}</p>

            {!product.available && (
              <div className="mt-6 border border-border bg-black/40 p-4 font-mono text-xs uppercase tracking-widest text-gray-400">
                Full product details are being prepared — message us for current availability.
              </div>
            )}

            {product.attributes.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.attributes.map((attribute) => (
                  <span key={attribute} className="border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gray-300">{attribute}</span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <AddToCartButton product={product} />
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 bg-primary px-6 py-4 font-mono text-xs font-bold uppercase tracking-widest text-black hover:bg-white">
                <MessageCircle className="h-5 w-5" /> Ask about availability
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-widest text-gray-500">
              <span>Rating · {product.rating}</span>
              {product.origin && <span className="text-gray-300">{product.origin}</span>}
            </div>
          </div>
        </div>

        {product.features.length > 0 && (
          <section className="mt-16 max-w-3xl">
            <h2 className="text-2xl font-bold uppercase">Key features</h2>
            <ul className="mt-6 grid gap-3">
              {product.features.map((feature) => (
                <li key={feature} className="flex gap-3 font-mono text-sm text-gray-300">
                  <Check className="h-4 w-4 shrink-0 text-primary" />{feature}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-16">
          <h2 className="text-2xl font-bold uppercase">Technical information</h2>
          <dl className="mt-6 grid border-t border-border sm:grid-cols-2">
            {product.specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 border-b border-border px-1 py-4 font-mono text-sm">
                <dt className="text-gray-400">{spec.label}</dt>
                <dd className="text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {product.colors.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold uppercase">Available colors</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <span key={color} className="border border-border px-3 py-1.5 font-mono text-xs text-gray-200">{color}</span>
              ))}
            </div>
          </section>
        )}

        {product.weights.length > 0 && (
          <section className="mt-16 max-w-3xl">
            <h2 className="text-2xl font-bold uppercase">Lengths &amp; weight</h2>
            <div className="mt-6 grid grid-cols-3 gap-px border border-border bg-border sm:grid-cols-4">
              {product.weights.map((weight) => (
                <div key={weight.length} className="bg-black/70 p-3 text-center">
                  <div className="font-sans text-sm font-bold text-white">{weight.length}</div>
                  <div className="mt-1 font-mono text-[11px] text-gray-400">{weight.weight}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
