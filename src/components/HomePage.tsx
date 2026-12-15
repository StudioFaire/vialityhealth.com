"use client";

import { Link } from "@/components/Link";
import Image from "next/image";
import { m } from "motion/react";
import { GrainOverlay } from "@/components/GrainOverlay";
import type { ShopifyProduct } from "@/lib/shopify/types";
import { ProductCard } from "@/components/ProductCard";

function VideoPanel({ src }: { src: string }) {
  return (
    <div className="relative flex-1 overflow-hidden">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 45%, var(--color-video-overlay) 100%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-2/5 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, var(--color-video-overlay-strong) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}

export function HomePage({ featuredProducts }: { featuredProducts: ShopifyProduct[] }) {
  return (
    <>
      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="relative h-screen w-full overflow-hidden">
        {/* Desktop: two video panels side-by-side */}
        <div className="hidden md:flex absolute inset-0">
          <VideoPanel src="/videos/double-helix.mp4" />
          <VideoPanel src="/videos/man-running.mp4" />
        </div>

        {/* Mobile: single video */}
        <div className="md:hidden absolute inset-0 bg-ink-well">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <video
            src="/videos/double-helix.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, var(--color-video-overlay) 100%)",
            }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-1/2 pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, var(--color-video-overlay-strong) 0%, transparent 100%)",
            }}
          />
        </div>

        <GrainOverlay />

        <div className="relative z-20 flex flex-col items-center justify-center h-full text-center px-6">
          <m.p
            className="text-lg font-sans font-light text-white mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            Research Grade Peptides. Verified by data.
          </m.p>

          <m.h1
            className="logo text-7xl text-white w-full h-24 max-w-2/6 md:max-w-1/6 relative invert"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Image
              src="/images/logotype.svg"
              alt="Viality logo"
              fill
              className="object-contain"
              loading="eager"
              sizes="(max-width: 768px) 50vw, 20vw"
            />
          </m.h1>

          <m.p
            className="text-lg font-sans font-light text-white mt-2 md:mt-4 max-w-xs"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 1, ease: "easeOut" }}
          >
            99% purity. Third-party tested.
          </m.p>

          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.9, ease: "easeOut" }}
            className="mt-10 grid sm:grid-cols-2 gap-4"
          >
            <Link
              href="/shop"
              className="px-9 py-3.5 bg-primary-foreground text-ink text-xs uppercase tracking-widest hover:bg-primary-foreground/90 active:bg-primary-foreground/80 transition-colors duration-200"
            >
              Shop Now
            </Link>
            <Link
              href="/about"
              className="px-9 py-3.5 border border-primary-foreground/50 text-primary-foreground text-xs uppercase tracking-widest hover:border-primary-foreground hover:bg-primary-foreground/8 transition-colors duration-200"
            >
              Our Philosophy
            </Link>
          </m.div>
        </div>

        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2"
        >
          <m.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-10 bg-primary-foreground/30"
          />
          <span className="text-primary-foreground/30 text-xs uppercase tracking-widest">
            scroll
          </span>
        </m.div>
      </section>

      {/* ── Featured Products ────────────────────────────── */}
      <section className="py-24 px-6 bg-surface-warm">
        <div className="max-w-7xl mx-auto">
          <header className="flex justify-between items-end mb-8">
            <h2 className="font-serif uppercase font-light text-4xl text-primary">
              The Collection
            </h2>
            <Link
              href="/shop"
              className="text-xs uppercase tracking-widest hidden md:inline-block border-b border-transparent hover:border-primary/30 pb-1 transition-colors"
            >
              Shop All
            </Link>
          </header>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              {featuredProducts.map((product, i) => (
                <m.div
                  className="last:hidden md:last:block"
                  key={product.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                >
                  <ProductCard product={product} />
                </m.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-primary/40">Products coming soon</p>
            </div>
          )}

          <div className="mt-12 text-center md:hidden">
            <Link
              href="/shop"
              className="inline-block border-b border-primary/30 pb-1 text-xs uppercase tracking-widest"
            >
              Shop All
            </Link>
          </div>
        </div>
      </section>

      {/* ── Trust Section ────────────────────────────────────── */}
      <section className="py-24 px-6 bg-background">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="order-2 md:order-1 grid grid-cols-2 gap-x-8 gap-y-12">
            {[
              {
                title: "Evidence-Led",
                desc: "Each compound earns its place through peer-reviewed science, not wellness trends.",
              },
              {
                title: "Third-Party Verified",
                desc: "Every batch is independently tested. Certificates of analysis, always available.",
              },
              {
                title: "Batch Transparency",
                desc: "Each product carries a batch number tied directly to its Certificate of Analysis.",
              },
              {
                title: "GMP Manufactured",
                desc: "Produced in a certified facility where consistency is non-negotiable.",
              },
            ].map((item, i) => (
              <m.div
                key={item.title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex flex-col gap-3"
              >
                <div className="size-7 border border-primary/15 flex items-center justify-center mb-2">
                  <div className="size-1.5 bg-accent" />
                </div>
                <h4 className="text-xs uppercase tracking-widest font-semibold">{item.title}</h4>
                <p className="text-sm text-primary/55 leading-relaxed">{item.desc}</p>
              </m.div>
            ))}
          </div>

          <div className="order-1 md:order-2">
            <h2 className="font-serif uppercase font-light text-4xl mb-6">our standards</h2>
            <Link
              href="/lab-reports"
              className="px-8 py-4 bg-primary text-primary-foreground text-xs uppercase tracking-widest hover:bg-primary/88 transition-colors inline-block"
            >
              View Lab Reports
            </Link>
          </div>
        </div>
      </section>

      {/* ── WhatsApp ────────────────────────────────────────── */}
      <span className="fixed bottom-6 right-6 z-50 grid place-content-center">
        <span className="absolute inset-0 animate-ping-snug rounded-[12.5px] bg-green-400"></span>
        <a className="relative" href="https://wa.me/61416505437" aria-label="Chat on WhatsApp">
          <Image
            src="/images/ChatOnWhatsAppButton/WhiteTheme/WhatsAppButtonWhiteSmall.svg"
            alt="Chat on WhatsApp"
            className="w-48"
            height={72}
            sizes="(max-width: 1440px) 1440px, (max-width: 1024px) 1024px, (max-width: 768px) 768px"
            priority
            width={320}
          />
        </a>
      </span>
    </>
  );
}
