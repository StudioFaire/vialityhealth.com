"use client";

import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from "react";
import { Link } from "@/components/Link";
import Image from "next/image";
import {
  Minus,
  Plus,
  FileText,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  MessageCircle,
  Truck,
  RotateCcw,
  HelpCircle,
  Mail,
} from "lucide-react";
import { m, AnimatePresence } from "motion/react";
import { useCart } from "@/components/CartProvider";
import { formatPrice } from "@/lib/utils";
import { EASE_EDITORIAL } from "@/lib/motion";
import type { ShopifyProduct, ShopifyProductVariant, ShopifyImage } from "@/lib/shopify/types";
import { getProductImages, getProductVariants } from "@/lib/shopify/product";

function ProductGallery({
  images,
  initialIndex = 0,
  productTitle,
}: {
  images: ShopifyImage[];
  initialIndex?: number;
  productTitle: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState(() =>
    Math.min(Math.max(initialIndex, 0), Math.max(images.length - 1, 0)),
  );
  const touchStartX = useRef<number | null>(null);
  const selectedImage = images[selectedIndex] ?? images[0] ?? null;
  const imageCount = images.length;
  const hasMultipleImages = imageCount > 1;
  const goToImage = (offset: number) => {
    if (!hasMultipleImages) return;
    setSelectedIndex((selectedIndex + offset + imageCount) % imageCount);
  };

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) goToImage(delta > 0 ? -1 : 1);
  };

  return (
    <div className="relative order-1 flex h-full min-h-[50vh] flex-col bg-surface-gallery lg:order-1 lg:min-h-0">
      <div
        className="relative mb-8 aspect-4/5 w-full overflow-hidden md:aspect-auto md:min-h-0 md:flex-1"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          {selectedImage && (
            <m.div
              key={selectedImage.url}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="w-full"
            >
              <Image
                src={selectedImage.url}
                alt={selectedImage.altText || productTitle}
                fill
                className="w-full rounded-lg object-cover md:object-contain"
                sizes="(max-width: 1440px) 1440px, (max-width: 1024px) 1024px, (max-width: 768px) 768px"
                priority
              />
            </m.div>
          )}
        </AnimatePresence>

        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={() => goToImage(-1)}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-background/85 text-primary shadow-sm backdrop-blur transition-colors hover:bg-background"
            >
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => goToImage(1)}
              aria-label="Next image"
              className="absolute right-4 top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border/60 bg-background/85 text-primary shadow-sm backdrop-blur transition-colors hover:bg-background"
            >
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
            <span className="absolute bottom-4 right-4 z-10 rounded-full border border-border/60 bg-background/85 px-3 py-1 text-[10px] uppercase tracking-widest text-primary/60 backdrop-blur">
              {selectedIndex + 1} / {imageCount}
            </span>
            <p className="sr-only" aria-live="polite">
              Image {selectedIndex + 1} of {imageCount}
            </p>
          </>
        )}
      </div>

      {hasMultipleImages && (
        <section
          className="relative w-full shrink-0"
          aria-roledescription="carousel"
          aria-label="Product image thumbnails"
        >
          <div className="overflow-x-auto scrollbar-none">
            <div className="flex -ml-4">
              {images.map((img, idx) => (
                <div
                  key={img.url}
                  role="group"
                  aria-roledescription="slide"
                  className="min-w-0 shrink-0 grow-0 basis-1/5 pl-4"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    aria-pressed={idx === selectedIndex}
                    className={`group flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border bg-card transition-colors hover:border-ring ${
                      idx === selectedIndex ? "border-2 border-ring" : "border border-border/40"
                    }`}
                  >
                    <div className="relative size-full object-cover transition duration-300 ease-in-out group-hover:scale-105">
                      <Image
                        src={img.url}
                        alt={img.altText || `${productTitle} ${idx + 1}`}
                        fill
                        className="h-full w-full object-cover"
                        sizes="80px"
                      />
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function BuyBox({
  product,
  selectedVariant,
  selectedOptions,
  onSelectOption,
  quantity,
  onQuantityChange,
  isAdding,
  onAdd,
  onBuyNow,
  freeShippingText,
  status,
}: {
  product: ShopifyProduct;
  selectedVariant?: ShopifyProductVariant;
  selectedOptions: Record<string, string>;
  onSelectOption: (name: string, value: string) => void;
  quantity: number;
  onQuantityChange: (value: number) => void;
  isAdding: boolean;
  onAdd: () => void;
  onBuyNow: () => void;
  freeShippingText?: string;
  status: string;
}) {
  const variants = getProductVariants(product);
  const price = selectedVariant?.price ?? product.priceRange.minVariantPrice;
  const compareAtPrice = selectedVariant?.compareAtPrice;
  const compareAtLabel =
    compareAtPrice && parseFloat(compareAtPrice.amount) > parseFloat(price.amount)
      ? formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)
      : null;
  const isAvailable = !!selectedVariant?.availableForSale;

  // Shopify adds a single "Default Title" option to products without real
  // variants. It is metadata, not a customer-facing choice.
  const options =
    product.options.length <= 1 && product.options[0]?.values[0] === "Default Title"
      ? []
      : product.options;

  // A value is shown as sold out only when every variant that matches it (and
  // the other current selections) is unavailable.
  const isValueAvailable = (optionName: string, value: string) =>
    variants.some((variant) => {
      const matchesValue = variant.selectedOptions.some(
        (opt) => opt.name === optionName && opt.value === value,
      );
      if (!matchesValue) return false;
      const matchesOtherSelections = variant.selectedOptions.every(
        (opt) =>
          opt.name === optionName ||
          !selectedOptions[opt.name] ||
          selectedOptions[opt.name] === opt.value,
      );
      return matchesOtherSelections && variant.availableForSale;
    });

  return (
    <>
      <header>
        <p className="mb-3 text-xs uppercase tracking-widest text-primary/40">Viality</p>
        <h1 className="mb-3 font-serif text-4xl font-light uppercase leading-tight text-primary xl:text-5xl">
          {product.title}
        </h1>
        {options.flatMap((option) =>
          option.values.length === 1
            ? [
                <p key={option.id} className="mb-1 text-sm font-light text-primary/55">
                  {option.values[0]}
                </p>,
              ]
            : [],
        )}
        <div className="flex items-baseline gap-3">
          <p className="text-2xl font-light tabular-nums text-primary">
            {formatPrice(price.amount, price.currencyCode)}
          </p>
          {compareAtLabel && (
            <p className="text-sm text-primary/40 line-through">{compareAtLabel}</p>
          )}
        </div>
        <p className="mt-2 flex items-center gap-2 text-[11px] uppercase tracking-widest text-primary/50">
          <span
            className={`size-1.5 rounded-full ${isAvailable ? "bg-emerald-600" : "bg-destructive"}`}
            aria-hidden
          />
          {!selectedVariant
            ? "Unavailable in this combination"
            : isAvailable
              ? "In stock"
              : "Out of stock"}
        </p>
        {product.productType && (
          <p className="mt-4 text-xs uppercase tracking-widest text-primary/40">
            {product.productType}
          </p>
        )}
      </header>

      {options.flatMap((option) =>
        option.values.length > 1
          ? [
              <fieldset key={option.id}>
                <legend className="mb-2 text-xs uppercase tracking-widest text-primary/40">
                  {option.name}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => {
                    const isSelected = selectedOptions[option.name] === value;
                    const isOptionValueAvailable = isValueAvailable(option.name, value);
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onSelectOption(option.name, value)}
                        aria-pressed={isSelected}
                        className={`px-4 py-2 text-xs uppercase tracking-widest transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : isOptionValueAvailable
                              ? "border border-border/60 text-primary/70 hover:border-primary/50"
                              : "border border-border/40 text-primary/35 line-through hover:border-primary/30"
                        }`}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>,
            ]
          : [],
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs uppercase tracking-widest text-primary/40">Quantity</span>
          <div className="flex items-center border border-border/60">
            <button
              type="button"
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              aria-label="Decrease quantity"
              className="flex h-10 w-10 items-center justify-center text-primary/40 transition-colors hover:text-primary"
            >
              <Minus size={13} />
            </button>
            <span className="w-9 text-center text-sm tabular-nums">{quantity}</span>
            <button
              type="button"
              onClick={() => onQuantityChange(quantity + 1)}
              aria-label="Increase quantity"
              className="flex h-10 w-10 items-center justify-center text-primary/40 transition-colors hover:text-primary"
            >
              <Plus size={13} />
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={isAdding || !isAvailable}
          className="flex h-12 w-full items-center justify-center bg-primary text-xs uppercase tracking-widest text-primary-foreground transition-[background-color,transform] hover:bg-primary/88 active:scale-[0.99] disabled:opacity-50"
        >
          {isAdding ? "Adding…" : !isAvailable ? "Out of Stock" : "Add to Cart"}
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          disabled={isAdding || !isAvailable}
          className="mx-auto block text-xs uppercase tracking-widest text-primary/55 underline decoration-primary/25 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary disabled:opacity-50"
        >
          Buy Now
        </button>
        <p className="sr-only" role="status">
          {status}
        </p>
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-border/40 pt-5 text-[10px] uppercase tracking-widest text-primary/50">
        {["Third-party tested", "Premium formulation", "Fast shipping", "Batch transparency"].map(
          (label) => (
            <li key={label} className="flex items-center gap-2">
              <span className="size-1 bg-accent" aria-hidden />
              {label}
            </li>
          ),
        )}
      </ul>

      {freeShippingText && (
        <p className="flex items-start gap-2 text-xs leading-relaxed text-primary/55">
          <Truck size={14} className="mt-0.5 shrink-0 text-primary/40" aria-hidden />
          {freeShippingText}
        </p>
      )}

      <a
        href="https://wa.me/61416505437"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest text-primary/50 transition-colors hover:text-primary"
      >
        <MessageCircle size={14} aria-hidden />
        Questions? Chat on WhatsApp
      </a>
    </>
  );
}

function ResourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <li className="border-b border-border/40">
      <Link
        href={href}
        className="group flex items-center justify-between gap-4 py-3.5 text-xs uppercase tracking-widest text-primary/60 transition-colors hover:text-primary"
      >
        <span className="flex items-center gap-3">{children}</span>
        <ArrowRight
          size={12}
          className="text-primary/30 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    </li>
  );
}

function ProductDetails({ description }: { description: string }) {
  return (
    <section className="border-t border-border/40 px-6 py-16 md:px-16 md:py-24">
      <div className="mx-auto grid max-w-300 gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <div>
          <p className="mb-4 text-xs uppercase tracking-widest text-primary/40">Details</p>
          <div
            className="prose prose-primary max-w-none text-sm font-light leading-[1.8] text-primary/70"
            dangerouslySetInnerHTML={{ __html: description }}
          />
          <div className="mt-10 space-y-2 border-t border-border/40 pt-6 text-xs italic leading-relaxed text-primary/50">
            <p>
              This product is intended strictly for laboratory and research purposes only. Not
              intended for human consumption.
            </p>
            <p>Due to hygiene and safety reasons, this item is final sale.</p>
          </div>
        </div>

        <aside className="lg:border-l lg:border-border/40 lg:pl-10">
          <p className="mb-4 text-xs uppercase tracking-widest text-primary/40">Resources</p>
          <ul>
            <ResourceLink href="/lab-reports">
              <FileText size={14} aria-hidden /> Lab reports &amp; COA
            </ResourceLink>
            <ResourceLink href="/policies/shipping">
              <Truck size={14} aria-hidden /> Shipping &amp; delivery
            </ResourceLink>
            <ResourceLink href="/policies/returns-and-refund">
              <RotateCcw size={14} aria-hidden /> Returns &amp; refunds
            </ResourceLink>
            <ResourceLink href="/faqs">
              <HelpCircle size={14} aria-hidden /> FAQs
            </ResourceLink>
            <ResourceLink href="/contact">
              <Mail size={14} aria-hidden /> Contact us
            </ResourceLink>
          </ul>
        </aside>
      </div>
    </section>
  );
}

function VerificationSection() {
  return (
    <section className="relative overflow-hidden bg-ink px-6 py-20 md:px-16 md:py-24">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "128px",
          mixBlendMode: "screen",
        }}
      />
      <div className="relative z-10 mx-auto flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
        >
          <p className="mb-4 text-xs uppercase tracking-widest text-primary-foreground/25">
            Verification
          </p>
          <h2 className="max-w-md font-serif text-3xl font-light uppercase leading-tight text-primary-foreground/90 md:text-4xl">
            <span>Verified clarity,</span>
            <span>
              <br />
              batch by batch.
            </span>
          </h2>
          <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-primary-foreground/40">
            Certificates of Analysis are available for every production run.
          </p>
        </m.div>
        <m.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, delay: 0.2, ease: EASE_EDITORIAL }}
          className="flex shrink-0 flex-col gap-4 sm:flex-row"
        >
          <Link
            href="/lab-reports"
            className="flex items-center gap-3 border border-primary-foreground/20 px-7 py-4 text-xs uppercase tracking-widest text-primary-foreground/70 transition-colors hover:border-primary-foreground/40 hover:text-primary-foreground/90"
          >
            <FileText size={14} />
            Lab Reports
          </Link>
          <Link
            href="/lab-reports"
            className="flex items-center gap-3 border border-primary-foreground/10 bg-primary-foreground/8 px-7 py-4 text-xs uppercase tracking-widest text-primary-foreground/60 transition-colors hover:bg-primary-foreground/12"
          >
            <ExternalLink size={14} />
            View COA
          </Link>
        </m.div>
      </div>
    </section>
  );
}

function MobileBuyBar({
  visible,
  title,
  priceLabel,
  isAdding,
  isAvailable,
  onAdd,
}: {
  visible: boolean;
  title: string;
  priceLabel: string;
  isAdding: boolean;
  isAvailable: boolean;
  onAdd: () => void;
}) {
  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 backdrop-blur transition-transform duration-300 ease-out lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="flex items-center gap-4 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] uppercase tracking-widest text-primary/50">{title}</p>
          <p className="text-sm tabular-nums text-primary">{priceLabel}</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          disabled={isAdding || !isAvailable}
          className="ml-auto h-11 min-w-36 bg-primary px-5 text-xs uppercase tracking-widest text-primary-foreground transition-colors hover:bg-primary/88 disabled:opacity-50"
        >
          {isAdding ? "Adding…" : !isAvailable ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

export function ProductPageClient({
  product,
  description,
  imageUrls = [],
  freeShippingText,
}: {
  product: ShopifyProduct;
  description: string;
  imageUrls?: string[];
  freeShippingText?: string;
}) {
  const { addItem, buyNow } = useCart();
  const variants = getProductVariants(product);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    product.options.forEach((opt) => {
      initial[opt.name] = opt.values[0];
    });
    return initial;
  });
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [status, setStatus] = useState("");
  const [showMobileBar, setShowMobileBar] = useState(false);
  const buyBoxRef = useRef<HTMLDivElement | null>(null);

  const selectedVariant = variants.find((v) =>
    v.selectedOptions.every((opt) => selectedOptions[opt.name] === opt.value),
  );

  // Keep every variant image and every product image in the gallery at all
  // times. Changing size only moves the selected slide, so thumbnails never
  // appear or disappear.
  const allVariantImageUrls = Array.from(
    new Set(variants.flatMap((variant) => variant.image_urls ?? [])),
  );
  const productImageUrls =
    imageUrls.length > 0 ? imageUrls : getProductImages(product).map((image) => image.url);
  const galleryImageUrls = Array.from(new Set([...allVariantImageUrls, ...productImageUrls]));
  const images = galleryImageUrls.map((url) => ({ url, altText: null, width: 0, height: 0 }));

  const selectedVariantImage = selectedVariant?.image_urls?.[0];
  const selectedVariantImageIndex = selectedVariantImage
    ? galleryImageUrls.indexOf(selectedVariantImage)
    : -1;
  const productImageUrlSet = new Set(productImageUrls);
  const firstProductImageIndex = galleryImageUrls.findIndex((url) => productImageUrlSet.has(url));
  const initialImageIndex =
    selectedVariantImageIndex >= 0
      ? selectedVariantImageIndex
      : Math.max(firstProductImageIndex, 0);

  const mobilePrice = selectedVariant?.price ?? product.priceRange.minVariantPrice;

  // Reveal the mobile buy bar once the buy box has scrolled out of view.
  useEffect(() => {
    const element = buyBoxRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setShowMobileBar(!entry.isIntersecting);
      },
      { rootMargin: "-80px 0px 0px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleAdd = async () => {
    if (!selectedVariant) return;
    setIsAdding(true);
    setStatus("Adding to cart");
    try {
      await addItem(selectedVariant.id, quantity);
      setStatus("Added to cart");
    } catch {
      setStatus("Could not add to cart");
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    setIsAdding(true);
    void buyNow(selectedVariant.id, quantity)
      .catch(() => setStatus("Could not start checkout"))
      .finally(() => setIsAdding(false));
  };

  const handleSelectOption = (name: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-background pt-18">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 px-6 pt-6 text-[11px] uppercase tracking-widest text-primary/40 md:px-12"
      >
        <Link href="/shop" className="transition-colors hover:text-primary">
          Shop
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="truncate text-primary/60">
          {product.title}
        </span>
      </nav>

      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_480px] lg:min-h-[calc(100svh-72px)] xl:grid-cols-[minmax(0,1fr)_520px]">
        <ProductGallery
          key={selectedVariant?.id ?? "default"}
          images={images}
          initialIndex={initialImageIndex}
          productTitle={product.title}
        />

        <div
          ref={buyBoxRef}
          className="order-1 lg:order-2 lg:sticky lg:top-[72px] lg:self-start lg:border-l lg:border-border/40"
        >
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
            className="mt-4 flex flex-col gap-6 p-8 xl:p-12"
          >
            <BuyBox
              product={product}
              selectedVariant={selectedVariant}
              selectedOptions={selectedOptions}
              onSelectOption={handleSelectOption}
              quantity={quantity}
              onQuantityChange={setQuantity}
              isAdding={isAdding}
              onAdd={handleAdd}
              onBuyNow={handleBuyNow}
              freeShippingText={freeShippingText}
              status={status}
            />
          </m.div>
        </div>
      </section>

      <ProductDetails description={description} />

      <VerificationSection />

      <MobileBuyBar
        visible={showMobileBar}
        title={product.title}
        priceLabel={formatPrice(mobilePrice.amount, mobilePrice.currencyCode)}
        isAdding={isAdding}
        isAvailable={!!selectedVariant?.availableForSale}
        onAdd={handleAdd}
      />
    </div>
  );
}
