"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Store,
  Package,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  XCircle,
  LockKeyhole,
} from "lucide-react";

import {
  distributorGetShopProducts,
  type DistributorShopProduct,
} from "@/lib/userApi";

import { clearToken } from "@/lib/endpointRoute";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

export default function DistributorShopPage() {
  const [products, setProducts] = useState<DistributorShopProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await distributorGetShopProducts({
        page: 1,
        limit: 50,
        search: search.trim(),
        category: category === "All" ? "" : category,
      });

      setProducts(response?.products || []);
      setCategories(response?.categories || []);
      setTotal(response?.pagination?.total || 0);
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          status?: number;
          data?: {
            code?: string;
            message?: string;
          };
        };
        message?: string;
      };

      if (apiError?.response?.status === 401) {
        clearToken();
        window.location.href = "/login";
        return;
      }

      if (
        apiError?.response?.data?.code ===
        "DISTRIBUTOR_PASSWORD_CHANGE_REQUIRED"
      ) {
        window.location.href =
          "/distributor-dashboard/change-password";
        return;
      }

      if (apiError?.response?.status === 403) {
        setError(
          apiError.response.data?.message ||
          "Your distributor account does not currently have access."
        );
      } else {
        setError(
          apiError?.response?.data?.message ||
          "Unable to load the wholesale catalogue. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadProducts();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadProducts]);

  return (
    <div className="min-h-screen bg-[#080D18] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080D18]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1500px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link
              href="/distributor-dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D]"
              aria-label="Back to dashboard"
            >
              <ArrowLeft size={19} />
            </Link>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C75E] to-[#B88725] text-[#111827]">
              <Store size={21} />
            </div>

            <div>
              <p className="text-sm font-black tracking-tight">
                PAINT<span className="text-[#E8B84D]">DOMAIN</span>
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                Private Wholesale Shop
              </p>
            </div>
          </div>

          <Link
            href="/distributor-dashboard"
            className="hidden items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D] sm:inline-flex"
          >
            <ArrowLeft size={14} />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-[26px] border border-[#E8B84D]/15 bg-gradient-to-br from-[#1A2941] via-[#142137] to-[#101827] p-6 sm:p-9 lg:p-11">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#E8B84D]/10" />
          <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-[#E8B84D]/[0.05] blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4CC75]">
              <LockKeyhole size={13} />
              Exclusive distributor catalogue
            </div>

            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Your Wholesale
              <span className="block text-[#E8B84D]">
                Shopping Destination.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              Browse products reserved for approved Paint Domain distributors.
              Enjoy dedicated wholesale pricing and product-specific minimum
              order quantities.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs font-semibold text-slate-200">
                <ShieldCheck size={16} className="text-[#E8B84D]" />
                Private access
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs font-semibold text-slate-200">
                <Package size={16} className="text-[#E8B84D]" />
                Wholesale catalogue
              </div>
            </div>
          </div>
        </section>

        {/* Catalogue heading */}
        <section className="mt-9">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B84D]">
                Distributor collection
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Wholesale Products
              </h2>
              <p className="mt-2 text-xs text-slate-500">
                Browse the products currently published for distributors.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#101827] px-4 py-3">
              <ShoppingBag size={17} className="text-[#E8B84D]" />
              <span className="text-xs font-bold text-slate-200">
                {loading ? "Loading..." : `${total} products`}
              </span>
            </div>
          </div>
        </section>

        {/* Search and filters */}
        <section className="mt-6 rounded-2xl border border-white/[0.07] bg-[#101827] p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[1fr_280px_auto]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search wholesale products..."
                className="h-12 w-full rounded-xl border border-white/10 bg-[#080D18] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#E8B84D]/50"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-white/10 bg-[#080D18] pl-11 pr-4 text-sm text-slate-200 outline-none focus:border-[#E8B84D]/50"
              >
                <option value="All">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => loadProducts()}
              disabled={loading}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E8B84D]/25 bg-[#E8B84D]/10 px-5 text-xs font-bold text-[#F4CC75] transition hover:bg-[#E8B84D]/20 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </section>

        {/* Product catalogue */}
        <section className="mt-7">
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.07] p-4 text-sm text-red-300">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Unable to display products</p>
                <p className="mt-1 text-xs leading-5 text-red-300/80">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => loadProducts()}
                  className="mt-3 text-xs font-bold underline"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]"
                >
                  <div className="aspect-[4/3] animate-pulse bg-white/[0.04]" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-6 w-1/2 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-10 animate-pulse rounded-lg bg-white/[0.04]" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#101827] px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8B84D]/15 bg-[#E8B84D]/[0.06] text-[#E8B84D]">
                <Package size={27} />
              </div>
              <h3 className="mt-5 text-base font-bold text-white">
                No wholesale products found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">
                {search || category !== "All"
                  ? "Try changing your search or category filter."
                  : "There are currently no published products in the distributor catalogue."}
              </p>
              {(search || category !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                  }}
                  className="mt-5 rounded-xl border border-[#E8B84D]/25 px-5 py-3 text-xs font-bold text-[#F4CC75] hover:bg-[#E8B84D]/10"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => {
                const available =
                  product.stockAvailability === "available";

                const image = product.productImages?.[0]?.url;

                return (
                  <article
                    key={product._id}
                    className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827] transition duration-300 hover:-translate-y-1 hover:border-[#E8B84D]/25 hover:shadow-xl hover:shadow-black/20"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#172235]">
                      {image ? (
                        <img
                          src={image}
                          alt={product.productName}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-600">
                          <Package size={42} strokeWidth={1.2} />
                        </div>
                      )}

                      <div className="absolute left-3 top-3 rounded-lg border border-white/10 bg-[#080D18]/85 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#F4CC75] backdrop-blur">
                        {product.productCategory}
                      </div>

                      <div
                        className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[9px] font-bold ${
                          available
                            ? "border border-emerald-500/20 bg-emerald-950/90 text-emerald-400"
                            : "border border-red-500/20 bg-red-950/90 text-red-400"
                        }`}
                      >
                        {available ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <XCircle size={12} />
                        )}
                        {available ? "Available" : "Out of stock"}
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                        Distributor exclusive
                      </p>

                      <h3 className="mt-2 min-h-[44px] text-base font-bold leading-6 text-white">
                        {product.productName}
                      </h3>

                      {product.description && (
                        <p className="mt-2 line-clamp-2 min-h-[36px] text-xs leading-5 text-slate-500">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-5 border-t border-white/[0.07] pt-4">
                        <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-500">
                          Wholesale price
                        </p>
                        <p className="mt-1 text-xl font-black text-[#E8B84D]">
                          {formatCurrency(product.wholesalePrice)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#080D18]/60 px-3 py-3">
                        <span className="text-[10px] font-medium text-slate-500">
                          Minimum order
                        </span>
                        <span className="text-xs font-bold text-slate-200">
                          {product.minimumOrderQuantity} unit
                          {product.minimumOrderQuantity === 1 ? "" : "s"}
                        </span>
                      </div>

                      <div
                        className={`mt-4 flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-[10px] font-bold uppercase tracking-wider ${
                          available
                            ? "border-[#E8B84D]/20 bg-[#E8B84D]/[0.07] text-[#F4CC75]"
                            : "border-white/[0.07] bg-white/[0.03] text-slate-500"
                        }`}
                      >
                        {available ? (
                          <>
                            <ShieldCheck size={14} />
                            Available for wholesale
                          </>
                        ) : (
                          <>
                            <XCircle size={14} />
                            Currently unavailable
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer note */}
        <section className="mt-10 flex flex-col gap-3 rounded-2xl border border-[#E8B84D]/10 bg-[#101827] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-[#E8B84D]" />
            <div>
              <p className="text-xs font-bold text-white">
                Your distributor pricing is private
              </p>
              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                This catalogue is restricted to approved distributor accounts.
              </p>
            </div>
          </div>

          <Link
            href="/distributor-dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#E8B84D] transition hover:text-[#F8D98F]"
          >
            Return to dashboard
            <ArrowLeft size={14} className="rotate-180" />
          </Link>
        </section>

        <footer className="mt-8 border-t border-white/[0.07] py-6 text-center text-[10px] text-slate-600">
          © {new Date().getFullYear()} Paint Domain. Distributor Portal.
        </footer>
      </main>
    </div>
  );
}
