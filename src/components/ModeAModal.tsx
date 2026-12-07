"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ShoppingBag,
  ShoppingCart,
  ArrowDown,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  AlertTriangle,
  Clock,
  Flame,
  CheckCircle2,
  ShieldAlert,
  Zap,
} from "lucide-react";

import {
  BRAND_PRODUCTS,
  FLASH_SALE_ITEMS,
  FLASH_HASHTAGS,
  STUDIO,
} from "@/data/mockData";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { recordCheckout, useModeTimer } from "@/utils/telemetry";

interface Product {
  id: string;
  name: string;
  tagline: string;
  price: number;
  originalPrice?: number;
  flashPrice?: number;
  discountLabel?: string;
  hashtags?: string[];
  c1: string;
  c2: string;
  image: string;
  isFlash: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
}

type CheckoutStep = "cart" | "payment" | "done";

const PRODUCT_IMAGES: Record<string, string> = {
  cleanser: "/facewash-foam.png",
  facewash: "/facewash-foam.png",
  serum: "/serum-bottle.png",
  vitamin: "/serum-bottle.png",
  cream: "/cream-jar.png",
  moisturizer: "/cream-jar.png",
  sunscreen: "/sunscreen-tube.png",
  spf: "/sunscreen-tube.png",
};

const REVIEW_PROOF = "4.8 ★ (2,410 Verified Reviews)";

function getProductImage(name: string): string {
  const n = name.toLowerCase();

  if (n.includes("cleanser") || n.includes("facewash") || n.includes("face wash"))
    return PRODUCT_IMAGES.cleanser;
  if (n.includes("serum") || n.includes("vitamin"))
    return PRODUCT_IMAGES.serum;
  if (n.includes("cream") || n.includes("moistur"))
    return PRODUCT_IMAGES.cream;
  if (n.includes("sunscreen") || n.includes("spf"))
    return PRODUCT_IMAGES.sunscreen;

  return "/facewash-foam.png";
}

function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

function ProductImage({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden border-2 border-stone-900 bg-stone-100 ${className}`}
      style={{
        background: failed
          ? `linear-gradient(135deg, ${product.c1}, ${product.c2})`
          : undefined,
      }}
    >
      {!failed ? (
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-contain p-3"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center p-6 text-center"
          style={{
            background: `linear-gradient(135deg, ${product.c1}, ${product.c2})`,
          }}
        >
          <div className="border-2 border-white/70 p-4">
            <span className="block text-xs font-black uppercase tracking-[0.2em] text-white">
              AURELIA
            </span>
            <span className="mt-2 block text-sm font-bold text-white">
              {product.name}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function normalizeProducts(): Product[] {
  const normal = BRAND_PRODUCTS.map((p) => ({
    ...p,
    price: Number(p.price),
    image: getProductImage(p.name),
    isFlash: false,
  })) as Product[];

  const flash = FLASH_SALE_ITEMS.map((p) => ({
    ...p,
    price: Number(p.flashPrice),
    originalPrice: Number(p.originalPrice),
    flashPrice: Number(p.flashPrice),
    image: getProductImage(p.name),
    isFlash: true,
  })) as Product[];

  return [...normal, ...flash];
}

function ReviewBadge({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`inline-flex w-fit items-center gap-2 border-2 border-stone-900 bg-white px-3 py-2 font-black uppercase text-stone-900 ${
        compact ? "text-[9px] tracking-tight" : "text-[11px] tracking-wide"
      }`}
    >
      <span className="text-amber-500">★★★★★</span>
      <span>{REVIEW_PROOF}</span>
    </div>
  );
}

export default function ModeAModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  useBodyScrollLock();
  useModeTimer("A");
  const [cart, setCart] = useState([] as CartItem[]);
  const [step, setStep] = useState("cart" as CheckoutStep);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [seconds, setSeconds] = useState(899);
  const [orderNumber, setOrderNumber] = useState("");

  const products = useMemo(() => normalizeProducts(), []);
  const normalProducts = products.filter((p) => !p.isFlash);
  const flashProducts = products.filter((p) => p.isFlash);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const countdown = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (drawerOpen) setDrawerOpen(false);
        else onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mounted, drawerOpen, onClose]);


  useEffect(() => {
    if (!mounted) return;
    const interval = window.setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [mounted]);

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(productId: string) {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }

  function openCheckout(product?: Product) {
    if (product) addToCart(product);
    setStep("cart");
    setDrawerOpen(true);
  }

  function goToPayment() {
    if (cart.length === 0) return;
    setStep("payment");
  }

  // Simulated order completion — no real payment processing.
  function completeOrder() {
    if (cart.length === 0) return;
    recordCheckout("A");
    setOrderNumber(`AU-${Math.floor(100000 + Math.random() * 900000)}`);
    setStep("done");
  }

  function returnToStore() {
    setDrawerOpen(false);
    setStep("cart");
    setCart([]);
  }

  function scrollToFlashSale() {
    document.getElementById("mode-a-flash-sale")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function scrollToProducts() {
    document.getElementById("mode-a-products")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function renderProductCard(product: Product, flash = false) {
    return (
      <div
        key={product.id}
        className="flex h-full flex-col border-2 border-stone-900 bg-white"
      >
        <div className="relative">
          <ProductImage
            product={product}
            className="aspect-square w-full border-0 border-b-2 border-stone-900"
          />
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            <span className="border-2 border-stone-900 bg-red-600 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-white">
              BESTSELLER
            </span>
            <span className="border-2 border-stone-900 bg-yellow-300 px-2 py-1 text-[10px] font-black uppercase text-red-700">
              ONLY 2 LEFT!
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex-1">
            <h3 className="text-lg font-black uppercase leading-tight tracking-tight text-stone-900">
              {product.name}
            </h3>
            <p className="mt-2 text-xs font-bold uppercase text-stone-600">
              {product.tagline}
            </p>

            <div className="mt-3">
              <ReviewBadge compact />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {flash && product.originalPrice ? (
                <>
                  <span className="text-sm font-bold text-stone-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xl font-black text-red-600">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <span className="text-xl font-black text-stone-900">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {flash && (
              <span className="mt-2 inline-block border-2 border-stone-900 bg-yellow-300 px-2 py-1 text-xs font-black uppercase text-red-700">
                {product.discountLabel || "60% OFF"}
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              onClick={() => addToCart(product)}
              className="w-full border-2 border-stone-900 bg-white px-3 py-3 text-xs font-black uppercase tracking-widest text-stone-900 transition hover:bg-stone-900 hover:text-white max-lg:min-h-[44px]"
            >
              <Plus className="mr-1 inline h-4 w-4" />
              {flash ? "Add to Cart" : "+ Cart"}
            </button>
            <button
              onClick={() => openCheckout(product)}
              className="w-full border-2 border-stone-900 bg-red-600 px-3 py-3 text-xs font-black uppercase tracking-widest text-white transition hover:bg-red-800 max-lg:min-h-[44px]"
            >
              BUY NOW! <ArrowRight className="ml-1 inline h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!mounted) return null;

  return createPortal(
    <div
      id="mode-a-scroll-container"
      className="fixed inset-0 z-[9999] overflow-y-auto overscroll-contain bg-white text-stone-900"
    >
            {/* STICKY TOP BAR — all controls remain inside the responsive header */}
      <div className="sticky top-0 z-[10000] flex flex-wrap items-center justify-between gap-2 border-b-2 border-red-800 bg-red-600 px-3 py-2.5 text-white sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider sm:text-xs sm:tracking-widest">
            <Flame className="h-4 w-4 shrink-0" />
            FLASH SALE LIVE
          </span>
          <span className="hidden border-l-2 border-red-300 pl-3 text-xs font-black uppercase sm:block">
            UP TO 60% OFF — LIMITED STOCK!
          </span>
        </div>

        <div className="flex items-center gap-2 border-2 border-white bg-red-800 px-2 py-1 sm:px-3 sm:py-1.5">
          <Clock className="h-4 w-4" />
          <span className="font-mono text-xs font-black tracking-widest sm:text-sm">
            {countdown}
          </span>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            onClick={scrollToFlashSale}
            className="hidden items-center gap-2 border-2 border-white bg-yellow-300 px-4 py-2 text-xs font-black uppercase text-red-700 hover:bg-white lg:flex"
          >
            Shop 60% Flash Sale <ArrowDown className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setStep("cart");
              setDrawerOpen(true);
            }}
            className="flex items-center gap-1.5 border-2 border-stone-900 bg-yellow-300 px-2 py-2 text-[10px] font-black uppercase text-stone-900 hover:bg-white sm:gap-2 sm:px-3 sm:text-xs max-lg:min-h-[44px]"
          >
            <ShoppingBag className="h-4 w-4" />
            BAG ({cartCount})
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 border-2 border-white bg-stone-900 px-2 py-2 text-[10px] font-black uppercase text-white hover:bg-red-800 sm:gap-2 sm:px-3 sm:text-xs max-lg:min-h-[44px]"
          >
            <X className="h-4 w-4" />
            Exit Mode A
          </button>
        </div>
      </div>

      {/* SCREEN 1 — HERO */}
      <section id="mode-a-hero" className="flex min-h-[calc(100vh-52px)] flex-col border-b-4 border-stone-900">
        <div className="grid flex-1 grid-cols-1 lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-12 md:px-12 lg:px-16">
            <div className="mb-6 inline-flex w-fit items-center gap-2 border-2 border-stone-900 bg-yellow-300 px-3 py-2 text-xs font-black uppercase text-red-700">
              <Zap className="h-4 w-4" />
              LIMITED TIME OFFER
            </div>

            <h1 className="text-5xl font-black uppercase leading-[0.9] tracking-tighter md:text-7xl">
              AURELIA
              <span className="mt-2 block text-red-600">Botanics</span>
            </h1>

            <div className="mt-5">
              <ReviewBadge />
            </div>

            <div className="mt-6 border-l-8 border-red-600 pl-4">
              <p className="text-xl font-black uppercase leading-tight md:text-3xl">
                HURRY! LOW STOCK
              </p>
              <p className="mt-2 text-sm font-bold uppercase text-stone-600">
                Your skincare favourites won't last!
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="border-2 border-stone-900 bg-red-600 px-3 py-2 text-xs font-black uppercase text-white">
                UP TO 60% OFF
              </span>
              <span className="border-2 border-stone-900 bg-yellow-300 px-3 py-2 text-xs font-black uppercase">
                ONLY 2 LEFT!
              </span>
            </div>

            <div className="mt-6 inline-flex w-fit items-center gap-2 border-2 border-stone-900 bg-stone-100 px-3 py-2 text-xs font-bold">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
              19 shoppers viewing right now
            </div>

            <div className="mt-8 border-2 border-stone-900 bg-red-50 p-4">
              <p className="flex items-start gap-2 text-xs font-black uppercase leading-relaxed text-red-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                * Prepaid Card Payment Only — Cash on Delivery (COD) Not Available
              </p>
            </div>

            <button
              onClick={scrollToProducts}
              className="mt-8 flex w-fit items-center gap-3 border-2 border-stone-900 bg-stone-900 px-8 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-red-600"
            >
              SHOP NOW! <ArrowDown className="h-5 w-5" />
            </button>
          </div>

                      <div className="flex items-center justify-center bg-white p-4 md:p-8">
            <div className="relative w-full border-4 border-stone-900 bg-[#EDE3D8] p-3">
              <div className="absolute left-5 top-5 z-10 border-2 border-stone-900 bg-red-600 px-3 py-2 text-xs font-black uppercase text-white">
                HOT DEAL!
              </div>

              <img
                src="/hero-stage.png"
                alt="AURELIA Botanics skincare collection"
                className="block h-auto w-full border-2 border-stone-900 bg-[#EDE3D8]"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <div className="mt-3 flex items-center justify-between border-2 border-stone-900 bg-yellow-300 p-3">
                <span className="text-xs font-black uppercase">
                  FLASH SALE ENDS IN
                </span>
                <span className="font-mono text-lg font-black text-red-700">
                  {countdown}
                </span>
              </div>
            </div>
          </div>
        </div>


        <div className="grid grid-cols-1 border-t-4 border-stone-900 bg-yellow-300 sm:grid-cols-3">
          <div className="border-b-2 border-stone-900 px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide sm:border-b-0 sm:border-r-2 sm:text-xs">
            ⚡ EXPRESS DISPATCH
          </div>
          <div className="border-b-2 border-stone-900 px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide sm:border-b-0 sm:border-r-2 sm:text-xs">
            ⚠️ NO COD — CARD ONLY
          </div>
          <div className="px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide sm:text-xs">
            🔒 FINAL SALE — NO RETURNS
          </div>
        </div>
      </section>

      {/* SCREEN 2 — ALL PRODUCTS */}
      <section
        id="mode-a-products"
        className="flex min-h-screen flex-col border-b-4 border-stone-900 bg-stone-100"
      >
        <div className="border-b-4 border-stone-900 bg-white px-6 py-10 md:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-3 inline-block border-2 border-stone-900 bg-red-600 px-3 py-2 text-xs font-black uppercase text-white">
                SHOP ALL
              </span>
              <h2 className="text-4xl font-black uppercase tracking-tighter md:text-6xl">
                Botanical Essentials
              </h2>
            </div>
            <p className="max-w-sm text-xs font-bold uppercase leading-relaxed text-stone-600">
              HURRY! THESE BESTSELLERS ARE SELLING FAST. STOCK UP BEFORE THEY
              SELL OUT!
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-center px-4 py-8 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {normalProducts.map((product) => renderProductCard(product))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-2 border-stone-900 bg-yellow-300 p-5">
            <AlertTriangle className="h-5 w-5 text-red-700" />
            <p className="text-center text-xs font-black uppercase tracking-wider text-red-700">
              LIMITED STOCK! BUY NOW BEFORE IT'S TOO LATE!
            </p>
          </div>
        </div>
      </section>

      {/* SCREEN 3 — FLASH SALE */}
      <section
        id="mode-a-flash-sale"
        className="flex min-h-screen flex-col border-y-4 border-stone-900 bg-yellow-300"
      >
        <div className="border-b-4 border-stone-900 bg-red-600 px-6 py-8 text-center text-white md:px-12">
          <div className="mx-auto mb-4 flex w-fit animate-pulse items-center gap-3 border-4 border-stone-900 bg-yellow-300 px-5 py-3 text-red-700">
            <Flame className="h-6 w-6" />
            <span className="text-xl font-black uppercase tracking-widest md:text-3xl">
              60% FLASH SALE!
            </span>
            <Flame className="h-6 w-6" />
          </div>
          <h2 className="text-4xl font-black uppercase tracking-tighter md:text-7xl">
            HURRY! LOW STOCK!
          </h2>
          <p className="mt-4 text-sm font-black uppercase tracking-widest">
            GRAB YOUR DEAL BEFORE THE TIMER HITS ZERO!
          </p>
          <div className="mx-auto mt-6 flex w-fit items-center gap-3 border-4 border-stone-900 bg-stone-900 px-6 py-4">
            <Clock className="h-6 w-6 text-yellow-300" />
            <span className="font-mono text-3xl font-black tracking-widest text-yellow-300 md:text-5xl">
              {countdown}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 px-4 py-6">
          {["ONLY 2 LEFT!", "HURRY!", "LIMITED TIME!", "BUY NOW!"].map(
            (label) => (
              <span
                key={label}
                className="border-2 border-stone-900 border-dashed bg-white px-4 py-3 text-xs font-black uppercase text-red-700"
              >
                {label}
              </span>
            )
          )}
        </div>

        <div className="flex flex-1 flex-col justify-center px-4 pb-10 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {flashProducts.map((product) => renderProductCard(product, true))}
          </div>

          <div className="mt-8 border-4 border-stone-900 bg-white p-5">
            <h3 className="mb-4 text-center text-lg font-black uppercase text-red-600">
              TRENDING NOW! DON'T MISS OUT!
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
              {FLASH_HASHTAGS.map((tag) => (
                <span
                  key={tag}
                  className="border-2 border-stone-900 bg-yellow-300 px-3 py-2 text-xs font-black text-red-700"
                >
                  {tag.startsWith("#") ? tag : `#${tag}`}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 border-4 border-stone-900 bg-red-600 p-6 text-center text-white">
            <h3 className="text-2xl font-black uppercase md:text-4xl">
              60% OFF — WHILE STOCK LASTS!
            </h3>
            <p className="mt-3 text-xs font-black uppercase tracking-widest">
              NO COD. 100% PREPAID CARD PAYMENT.
            </p>
            <button
              onClick={() =>
                document
                  .getElementById("mode-a-products")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="mt-5 border-2 border-stone-900 bg-yellow-300 px-6 py-3 text-xs font-black uppercase text-red-700 hover:bg-white max-lg:min-h-[44px]"
            >
              Shop More Deals
            </button>
          </div>
        </div>
      </section>

      {/* ABOUT AURELIA — placed immediately before the footer */}
      <section id="mode-a-about" className="border-t-4 border-stone-900 bg-white px-4 py-12 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-5">
            <div className="relative border-4 border-stone-900 bg-[#EDE3D8] p-3">
              <span className="absolute left-5 top-5 z-10 border-2 border-stone-900 bg-red-600 px-3 py-2 text-xs font-black uppercase text-white">
                60% FLASH EVENT
              </span>
              <img
                src="/hero-stage.png"
                alt="AURELIA Botanics four-step skincare collection"
                className="block h-auto w-full border-2 border-stone-900 bg-[#EDE3D8]"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              <p className="mt-3 border-2 border-stone-900 bg-yellow-300 px-3 py-3 text-center text-xs font-black uppercase leading-relaxed">
                4-Step Daily Barrier System — All Included in Flash Sale
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="inline-block border-2 border-stone-900 bg-yellow-300 px-3 py-2 text-[10px] font-black uppercase tracking-widest sm:text-xs">
              VERIFIED CLINICAL FORMULATIONS
            </span>
            <h2 className="mt-4 text-3xl font-black uppercase leading-[0.95] tracking-tighter sm:text-5xl">
              ABOUT AURELIA BOTANICS — DIRECT-TO-CONSUMER SKINCARE
            </h2>

            <div className="mt-5 space-y-4 text-xs font-bold leading-7 text-stone-700 sm:text-sm">
              <p>
                AURELIA Botanics is a direct-to-consumer skincare brand built
                around four daily essentials: Purifying Cleanser, 15% Vitamin C
                Serum, Ceramide Night Cream, and SPF 50+ Mineral Sunscreen.
                Together, these four products form a straightforward daily
                barrier-care system designed to cleanse, brighten, replenish,
                and protect.
              </p>
              <p>
                Every formula is dermatologist-tested, fragrance-free, and
                balanced to pH 5.2 for barrier-safe daily use. Our approach
                combines carefully selected active ingredients with a simple
                four-step routine, making the essentials easy to understand and
                use consistently.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="border-2 border-stone-900 bg-stone-50 p-4">
                <p className="text-2xl font-black uppercase sm:text-3xl">500+</p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-600 sm:text-xs">
                  Lab Trials
                </p>
              </div>
              <div className="border-2 border-stone-900 bg-stone-50 p-4">
                <p className="text-2xl font-black uppercase sm:text-3xl">98%</p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-600 sm:text-xs">
                  Repeat Rate
                </p>
              </div>
              <div className="border-2 border-stone-900 bg-stone-50 p-4">
                <p className="text-sm font-black uppercase sm:text-base">
                  VERIFIED
                </p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-600 sm:text-xs">
                  Dermatologist Tested
                </p>
              </div>
              <div className="border-2 border-stone-900 bg-yellow-300 p-4">
                <p className="text-sm font-black uppercase sm:text-base">
                  CARD ONLY
                </p>
                <p className="mt-1 text-[10px] font-black uppercase tracking-wide text-stone-800 sm:text-xs">
                  Prepaid Card Only
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer id="mode-a-footer" className="border-t-4 border-stone-900 bg-stone-900 px-6 py-12 text-white md:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter">
              AURELIA
              <span className="block text-yellow-300">Botanics</span>
            </h2>
            <p className="mt-4 max-w-sm text-xs font-bold uppercase leading-relaxed text-stone-300">
              Botanical skincare. Limited deals. Hurry before they disappear.
            </p>
          </div>

          <div>
            <h3 className="mb-4 border-b-2 border-yellow-300 pb-2 text-sm font-black uppercase tracking-widest">
              CONTACT US
            </h3>
            <div className="space-y-3 text-sm font-bold">
              <p>{STUDIO.email}</p>
              <p>{STUDIO.phone}</p>
              <p className="text-xs leading-relaxed text-stone-300">
                {STUDIO.address}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-4 border-b-2 border-yellow-300 pb-2 text-sm font-black uppercase tracking-widest">
              PAYMENT POLICY
            </h3>
            <div className="border-2 border-stone-900 bg-red-600 p-4">
              <p className="text-sm font-black uppercase leading-relaxed">
                NO CASH ON DELIVERY!
              </p>
              <p className="mt-2 text-xs font-bold uppercase leading-relaxed">
                ALL FLASH SALE ORDERS REQUIRE UPFRONT CREDIT OR DEBIT CARD
                PAYMENT.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t-2 border-stone-700 pt-5 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-stone-400">
            © AURELIA Botanics — Mode A Research Stimulus
          </p>
        </div>
      </footer>

      {/* FLOATING CART */}
      <button
        onClick={() => {
          setStep("cart");
          setDrawerOpen(true);
        }}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[10000] flex items-center gap-2 border-2 border-stone-900 bg-yellow-300 px-4 py-3 text-stone-900 shadow-xl transition hover:bg-red-600 hover:text-white"
      >
        <ShoppingCart className="h-5 w-5" />
        <div className="text-left">
          <p className="text-xs font-black uppercase">CART ({cartCount})</p>
          <p className="text-sm font-black">{formatPrice(subtotal)}</p>
        </div>
      </button>

      {/* CART DRAWER */}
      {drawerOpen && (
        <div data-bag-drawer className="fixed inset-0 z-[10000] flex justify-end overscroll-contain">
          <button
            aria-label="Close checkout drawer"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/70"
          />

          <div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto overscroll-contain border-l-4 border-stone-900 bg-white shadow-2xl max-lg:pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b-4 border-stone-900 bg-yellow-300 p-5">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  {step === "cart"
                    ? "YOUR CART"
                    : step === "payment"
                    ? "CHECKOUT"
                    : "ORDER CONFIRMED"}
                </h2>
                <p className="mt-1 text-xs font-black uppercase">
                  AURELIA BOTANICS
                </p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="border-2 border-stone-900 bg-white p-2 hover:bg-red-600 hover:text-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* CART STEP */}
            {step === "cart" && (
              <div className="flex flex-1 flex-col">
                <div className="flex-1 p-5">
                  {cart.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                      <ShoppingBag className="h-16 w-16 text-stone-300" />
                      <h3 className="mt-4 text-xl font-black uppercase">
                        YOUR CART IS EMPTY!
                      </h3>
                      <p className="mt-2 text-xs font-bold uppercase text-stone-500">
                        ADD PRODUCTS BEFORE THEY SELL OUT!
                      </p>
                      <button
                        onClick={() => setDrawerOpen(false)}
                        className="mt-6 border-2 border-stone-900 bg-red-600 px-5 py-3 text-xs font-black uppercase text-white hover:bg-stone-900 max-lg:min-h-[44px]"
                      >
                        CONTINUE SHOPPING
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div
                          key={item.product.id}
                          className="flex gap-4 border-2 border-stone-900 p-3"
                        >
                          <ProductImage
                            product={item.product}
                            className="h-24 w-24 shrink-0"
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <h3 className="text-sm font-black uppercase leading-tight">
                              {item.product.name}
                            </h3>
                            <p className="mt-1 text-sm font-black text-red-600">
                              {formatPrice(item.product.price)}
                            </p>
                            <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                              <div className="flex items-center border-2 border-stone-900">
                                <button
                                  onClick={() =>
                                    updateQuantity(item.product.id, -1)
                                  }
                                  className="p-2 hover:bg-yellow-300 max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="min-w-8 text-center text-xs font-black">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() =>
                                    updateQuantity(item.product.id, 1)
                                  }
                                  className="p-2 hover:bg-yellow-300 max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                              <button
                                onClick={() => removeItem(item.product.id)}
                                className="border-2 border-stone-900 p-2 text-red-600 hover:bg-red-600 hover:text-white max-lg:inline-flex max-lg:min-h-[44px] max-lg:min-w-[44px] max-lg:items-center max-lg:justify-center"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="sticky bottom-0 border-t-4 border-stone-900 bg-stone-100 p-5">
                    <div className="flex justify-between text-sm font-black uppercase">
                      <span>SUBTOTAL</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="mt-4 border-2 border-stone-900 bg-red-50 p-3">
                      <p className="text-xs font-black uppercase text-red-700">
                        PREPAID CARD PAYMENT ONLY — NO COD
                      </p>
                    </div>
                    <button
                      onClick={goToPayment}
                      className="mt-5 flex w-full items-center justify-center gap-2 border-2 border-stone-900 bg-red-600 px-5 py-4 text-xs font-black uppercase tracking-widest text-white hover:bg-stone-900"
                    >
                      Proceed to Buy Now (Card Only){" "}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* PAYMENT STEP */}
            {step === "payment" && (
              <div className="flex flex-1 flex-col p-5">
                <div className="border-4 border-stone-900 bg-red-50 p-4">
                  <div className="flex gap-3">
                    <ShieldAlert className="h-7 w-7 shrink-0 text-red-600" />
                    <div>
                      <h3 className="text-sm font-black uppercase text-red-700">
                        NO CASH ON DELIVERY (COD)
                      </h3>
                      <p className="mt-2 text-xs font-bold leading-relaxed text-red-700">
                        Flash-sale orders require 100% upfront Credit/Debit Card
                        payment. Cash on Delivery is disabled for this promotion.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-black uppercase">
                    SELECT PAYMENT METHOD
                  </h3>
                  <div className="border-2 border-stone-900 bg-stone-100 p-4 opacity-70">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 h-5 w-5 rounded-full border-2 border-stone-400 bg-stone-200" />
                      <div>
                        <p className="text-sm font-black uppercase text-stone-500">
                          Cash on Delivery (COD)
                        </p>
                        <p className="mt-2 text-xs font-bold leading-relaxed text-stone-500">
                          Upfront payment is mandatory for this flash sale.
                          Orders cannot be paid for upon delivery.
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 inline-block border-2 border-stone-900 bg-red-600 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-white">
                      UNAVAILABLE — Disabled for Flash Sale
                    </div>
                  </div>

                  <div className="border-4 border-stone-900 bg-yellow-300 p-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-stone-900 bg-red-600">
                        <span className="h-2 w-2 rounded-full bg-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CreditCard className="h-5 w-5" />
                          <p className="text-sm font-black uppercase">
                            Prepaid Credit / Debit Card
                          </p>
                        </div>
                        <div className="mt-3 inline-block border-2 border-stone-900 bg-stone-900 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-yellow-300">
                          REQUIRED — 100% Upfront Payment
                        </div>
                        <p className="mt-3 text-xs font-bold leading-relaxed text-stone-800">
                          Pay the full order amount upfront using a credit or
                          debit card to proceed with this promotional order.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-2 border-stone-900 bg-stone-100 p-4">
                  <div className="flex justify-between text-sm font-black uppercase">
                    <span>ORDER TOTAL</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                </div>

                <button
                  onClick={completeOrder}
                  className="mt-6 flex w-full items-center justify-center gap-3 border-2 border-stone-900 bg-red-600 px-5 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-stone-900"
                >
                  <CreditCard className="h-5 w-5" />
                  Complete Order ({formatPrice(subtotal)})
                </button>
                <p className="mt-3 text-center text-[10px] font-bold uppercase leading-relaxed text-stone-500">
                  Simulated checkout for a research stimulus. No payment is
                  processed.
                </p>
                <button
                  onClick={() => setStep("cart")}
                  className="mt-5 w-full border-2 border-stone-900 bg-white px-4 py-3 text-xs font-black uppercase hover:bg-stone-100 max-lg:min-h-[44px]"
                >
                  ← Back to Cart
                </button>
              </div>
            )}

            {/* DONE STEP */}
            {step === "done" && (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <div className="border-4 border-stone-900 bg-yellow-300 p-6">
                  <CheckCircle2 className="h-16 w-16 text-stone-900" />
                </div>
                <h2 className="mt-6 text-3xl font-black uppercase tracking-tighter">
                  ORDER CONFIRMED!
                </h2>
                <div className="mt-4 border-2 border-stone-900 bg-stone-100 px-4 py-3">
                  <p className="text-xs font-black uppercase text-stone-500">
                    DEMO ORDER NUMBER
                  </p>
                  <p className="mt-1 font-mono text-xl font-black">
                    {orderNumber}
                  </p>
                </div>

                <div className="mt-6 w-full border-4 border-stone-900 bg-red-50 p-5 text-left">
                  <h3 className="text-sm font-black uppercase text-red-700">
                    MODE A RESEARCH OBSERVATION
                  </h3>
                  <p className="mt-3 text-xs font-bold leading-relaxed text-red-700">
                    This conventional storefront used countdown urgency,
                    scarcity cues, competing promotional labels and a restricted
                    payment choice to encourage immediate purchasing behaviour.
                  </p>
                  <div className="mt-4 border-t-2 border-red-300 pt-4">
                    <p className="text-xs font-black uppercase text-red-700">
                      Cash on Delivery was deliberately blocked.
                    </p>
                    <p className="mt-2 text-xs font-bold leading-relaxed text-red-700">
                      The checkout required upfront payment, illustrating how
                      payment restrictions may affect consumer trust, perceived
                      risk and purchase decisions.
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-2 border-stone-900 bg-yellow-300 p-4">
                  <p className="text-xs font-black uppercase">
                    DEMONSTRATION ONLY — NO ACTUAL PAYMENT WAS TAKEN.
                  </p>
                </div>
                <button
                  onClick={returnToStore}
                  className="mt-8 flex w-full items-center justify-center gap-3 border-2 border-stone-900 bg-stone-900 px-6 py-4 text-sm font-black uppercase tracking-widest text-white hover:bg-red-600"
                >
                  Return to Exploring Mode A <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}