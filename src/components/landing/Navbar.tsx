
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { apiGetCart, userGetStatus } from "@/lib/userApi";
import { useQuery } from "@tanstack/react-query";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Tools", href: "/tools" },
  { label: "Book Inspection", href: "/painting-estimator" },
  { label: "Blog", href: "/blog" },
  {
    label: "Services",
    children: [
      { label: "Request a Painter", href: "/painter-request" },
      { label: "Book Inspection", href: "/painting-estimator" },
      { label: "Training", href: "/lessons" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

interface CartItem {
  quantity: number;
  selectedColour?: string;
  itemType?: "product" | "tool";
}

interface AuthStatus {
  success: boolean;
  authenticated: boolean;
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

const CART_REMINDER_SESSION_KEY =
  "paintdomain-cart-reminder-dismissed";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [cartReminderDismissed, setCartReminderDismissed] =
    useState(false);

  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);

    window.addEventListener("scroll", handler);

    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Remember when the customer closes the cart reminder
  // for the remainder of the current browser session.
  useEffect(() => {
    try {
      setCartReminderDismissed(
        sessionStorage.getItem(CART_REMINDER_SESSION_KEY) === "true"
      );
    } catch {
      // Continue normally if session storage is unavailable.
    }
  }, []);

  const dismissCartReminder = () => {
    setCartReminderDismissed(true);

    try {
      sessionStorage.setItem(
        CART_REMINDER_SESSION_KEY,
        "true"
      );
    } catch {
      // The reminder still closes for the current page.
    }
  };

  // Authentication status
  const { data: authData } = useQuery<AuthStatus>({
    queryKey: ["auth-status"],
    queryFn: async () => {
      try {
        return (await userGetStatus()) as AuthStatus;
      } catch {
        return { success: false, authenticated: false };
      }
    },
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

  const isAuthenticated = authData?.authenticated === true;
  const authUser = authData?.user;

  // Fetch the customer's existing backend cart.
  // This uses the same query key as the shop, tools and cart pages.
  const { data: fetchedItems } = useQuery<CartItem[]>({
    queryKey: ["cart-product"],
    queryFn: async () => {
      const res = await apiGetCart();
      const rawItems = res?.cart?.items ?? res?.data ?? [];
      return rawItems as CartItem[];
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 30,
    refetchOnWindowFocus: true,
  });

  // Count actual quantities, including products and tools.
  const cartCount = (fetchedItems ?? []).reduce(
    (total, item) =>
      total + Math.max(0, Number(item.quantity) || 0),
    0
  );

  const isHome = pathname === "/";
  const isSolid = scrolled || !isHome;

  // Shared cart icon
  const CartIcon = ({ onClick }: { onClick?: () => void }) => (
    <Link
      href="/cart"
      onClick={onClick}
      className="relative flex items-center justify-center text-brand-lt-gray hover:text-brand-white transition-colors"
      aria-label={`Shopping cart${
        cartCount > 0 ? `, ${cartCount} items` : ""
      }`}
    >
      <ShoppingCart size={20} />

      {cartCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
          {cartCount}
        </span>
      )}
    </Link>
  );

  // Shared authentication button
  const AuthButton = ({
    mobile = false,
    onClick,
  }: {
    mobile?: boolean;
    onClick?: () => void;
  }) => {
    if (isAuthenticated && authUser) {
      return (
        <Link
          href={
            authUser.role === "admin"
              ? "/dashboard"
              : "/user-dashboard"
          }
          onClick={onClick}
          className={cn(
            "flex items-center gap-2 transition-colors group",
            mobile
              ? "px-3 py-2.5 text-sm text-brand-mid hover:text-white rounded-lg hover:bg-brand-raised"
              : "text-brand-mid hover:text-white"
          )}
          title={authUser.email}
        >
          <div className="w-7 h-7 rounded-full bg-brand-accent flex items-center justify-center text-brand-black font-bold text-xs flex-shrink-0">
            {authUser.email?.[0]?.toUpperCase() ?? "U"}
          </div>

          {mobile && (
            <span className="text-sm">{authUser.email}</span>
          )}
        </Link>
      );
    }

    return (
      <Link
        href="/login"
        onClick={onClick}
        className={cn(
          "text-sm text-brand-mid hover:text-white transition-colors",
          mobile
            ? "px-3 py-2.5 rounded-lg hover:bg-brand-raised"
            : "px-3 py-2"
        )}
      >
        Login
      </Link>
    );
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300",
          isSolid
            ? "bg-brand-black/90 backdrop-blur-md border-b border-brand-border/60"
            : "bg-brand-black/40 backdrop-blur-md"
        )}
      >
        {/* Scrolling promotional banner */}
        <div className="overflow-hidden bg-brand-accent text-brand-black border-b border-white/10">
          <div className="flex w-max animate-[marquee_22s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[1, 2, 3, 4].map((item) => (
              <span
                key={item}
                className="flex shrink-0 items-center gap-2 px-8 py-2 text-xs sm:text-sm font-bold uppercase tracking-wide"
              >
                <span aria-hidden="true"></span>
                BULK PAINT OFFER: Buy over 50 buckets of paint and enjoy FREE DELIVERY within Abuja!
                <span aria-hidden="true"></span>
                <span className="mx-3 text-brand-black/40">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>

        <div
          className={cn(
            "transition-all duration-300",
            isSolid ? "py-3" : "py-5"
          )}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <Link
                href="/"
                className="flex flex-col leading-none group"
              >
                <span className="text-white font-display text-xl font-bold tracking-tight group-hover:text-brand-accent transition-colors duration-200">
                  Paint Domain
                </span>

                <span className="text-brand-accent text-[10px] tracking-[0.18em] uppercase font-medium">
                  {/* &amp; Primary Interior Builders */}
                </span>
              </Link>

              {/* Desktop navigation */}
              <nav className="hidden lg:flex items-center gap-0.5">
                {navLinks.map((link) =>
                  link.children ? (
                    <div
                      key={link.label}
                      className="relative group"
                      onMouseEnter={() => setServicesOpen(true)}
                      onMouseLeave={() => setServicesOpen(false)}
                    >
                      <button
                        type="button"
                        className="flex items-center gap-1 px-3 py-2 text-sm text-brand-mid hover:text-white transition-colors rounded-md"
                        aria-expanded={servicesOpen}
                      >
                        {link.label}

                        <ChevronDown
                          size={13}
                          className={cn(
                            "transition-transform duration-200",
                            servicesOpen && "rotate-180"
                          )}
                        />
                      </button>

                      {servicesOpen && (
                        <div className="absolute top-full left-0 pt-1.5 w-52 z-50 animate-fade-in">
                          <div className="bg-brand-card border border-brand-border rounded-xl shadow-2xl py-1.5">
                            {link.children.map((child) => (
                              <Link
                                key={child.href}
                                href={child.href}
                                className="block px-4 py-2.5 text-sm text-brand-mid hover:text-white hover:bg-brand-raised transition-colors"
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      key={link.href}
                      href={link.href!}
                      className={cn(
                        "px-3 py-2 text-sm rounded-md transition-colors",
                        pathname === link.href
                          ? "text-brand-accent"
                          : "text-white hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                )}
              </nav>

              {/* Desktop buttons */}
              <div className="hidden lg:flex items-center gap-3">
                <CartIcon />
                <AuthButton />

                <Link
                  href="/painting-estimator"
                  className="bg-brand-accent text-brand-black text-sm font-semibold px-5 py-2.5 rounded-md hover:bg-brand-accent-lt transition-colors"
                >
                  Get a Quote
                </Link>
              </div>

              {/* Mobile cart */}
              <div className="flex items-center gap-3 px-3 py-2 lg:hidden">
                <CartIcon
                  onClick={() => setMobileOpen(false)}
                />
              </div>

              {/* Mobile menu toggle */}
              <button
                type="button"
                className="lg:hidden text-white p-2 rounded-md hover:bg-brand-raised"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={
                  mobileOpen ? "Close menu" : "Open menu"
                }
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? (
                  <X size={20} />
                ) : (
                  <Menu size={20} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-brand-black border-t border-brand-border/60 z-30 px-4 py-4 flex flex-col gap-0.5 animate-fade-in">
            {navLinks.map((link) =>
              link.children ? (
                <div key={link.label}>
                  <p className="px-3 py-2 text-[10px] text-brand-accent uppercase tracking-[0.15em] font-semibold">
                    {link.label}
                  </p>

                  {link.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className="block px-6 py-2.5 text-sm text-brand-mid hover:text-white transition-colors"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href!}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "px-3 py-2.5 text-sm rounded-lg transition-colors",
                    pathname === link.href
                      ? "text-brand-accent bg-brand-accent-muted"
                      : "text-brand-mid hover:text-white hover:bg-brand-raised"
                  )}
                >
                  {link.label}
                </Link>
              )
            )}

            {/* Mobile buttons */}
            <div className="border-t border-brand-border/60 mt-2 pt-3 flex flex-col gap-2">
              <AuthButton
                mobile
                onClick={() => setMobileOpen(false)}
              />

              <Link
                href="/painter-request"
                onClick={() => setMobileOpen(false)}
                className="bg-brand-accent text-brand-black text-sm font-semibold px-5 py-2.5 rounded-md text-center hover:bg-brand-accent-lt transition-colors"
              >
                Get a Quote
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Returning customer cart reminder */}
      {isHome &&
        isAuthenticated &&
        cartCount > 0 &&
        !cartReminderDismissed && (
          <div className="fixed left-1/2 top-1/2 z-50 w-[90vw] sm:w-[80vw] max-w-[750px] min-h-[340px] max-h-[85vh] -translate-x-1/2 -translate-y-1/2 animate-fade-in">
            <div className="relative flex min-h-[340px] h-full flex-col justify-center overflow-y-auto rounded-2xl border-2 border-brand-accent/50 bg-brand-card shadow-2xl shadow-black/60">
              <button
                type="button"
                onClick={dismissCartReminder}
                aria-label="Close cart reminder"
                className="absolute top-4 right-4 z-10 rounded-full p-2.5 text-brand-mid hover:bg-brand-raised hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              <div className="px-7 py-12 sm:px-12 sm:py-14">
                <div className="flex flex-col items-center text-center gap-5 mb-7">
                  <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl bg-brand-accent/15 text-brand-accent">
                    <ShoppingCart className="h-11 w-11 sm:h-14 sm:w-14" />
                  </div>

                  <div className="min-w-0 w-full">
                    <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
                      Your cart is waiting!
                    </p>

                    <p className="text-base sm:text-lg text-brand-accent font-semibold mt-3">
                      {cartCount}{" "}
                      {cartCount === 1 ? "item" : "items"} saved in your cart
                    </p>
                  </div>
                </div>

                <p className="text-base sm:text-lg text-brand-mid leading-relaxed text-center mb-8 max-w-xl mx-auto">
                  You have items waiting in your shopping cart.
                  Continue where you left off and complete your order
                  whenever you're ready.
                </p>

                <Link
                  href="/cart"
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-brand-accent px-8 py-5 text-lg sm:text-xl font-bold text-brand-black hover:bg-brand-accent-lt transition-colors shadow-lg"
                >
                  View My Cart
                  <ShoppingCart size={23} />
                </Link>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
