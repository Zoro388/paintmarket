"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Store,
  Package,
  ShoppingBag,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

import {
  distributorGetShopProducts,
  distributorGetCart,
  distributorAddToCart,
  type DistributorShopProduct,
} from "@/lib/userApi";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

export default function DistributorShopPage() {
  const [products, setProducts] = useState<DistributorShopProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [addingProductId, setAddingProductId] = useState("");
  const [cartMessage, setCartMessage] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await distributorGetShopProducts({
        page,
        limit: 12,
        search: search.trim(),
        category,
      });

      const result = response?.data ?? response;

      setProducts(Array.isArray(result?.products) ? result.products : []);
      setCategories(
        Array.isArray(result?.categories) ? result.categories : []
      );
      setTotalPages(
        Math.max(1, Number(result?.pagination?.totalPages) || 1)
      );
      setTotal(Number(result?.pagination?.total) || 0);
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          status?: number;
          data?: { message?: string };
        };
        message?: string;
      };

      if (apiError?.response?.status === 401) {
        window.location.href = "/login";
        return;
      }

      setError(
        apiError?.response?.data?.message ||
          apiError?.message ||
          "Unable to load distributor products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadProducts();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [loadProducts]);

  const loadCartCount = useCallback(async () => {
    try {
      const response = await distributorGetCart();
      const result = response?.data ?? response;
      setCartCount(Number(result?.cart?.itemCount) || 0);
    } catch {
      // Cart count can be refreshed when the distributor retries.
    }
  }, []);

  useEffect(() => {
    loadCartCount();
  }, [loadCartCount]);

  const handleAddToCart = async (product: DistributorShopProduct) => {
    setAddingProductId(product._id);
    setCartMessage("");

    try {
      const response = await distributorAddToCart({
        productId: product._id,
        quantity: product.minimumOrderQuantity,
      });

      const result = response?.data ?? response;
      setCartCount(Number(result?.cart?.items?.reduce(
        (total: number, item: { quantity: number }) => total + item.quantity,
        0
      )) || cartCount + product.minimumOrderQuantity);

      setCartMessage(`${product.productName} added to your cart.`);
      await loadCartCount();
    } catch (err: unknown) {
      const apiError = err as {
        response?: { status?: number; data?: { message?: string } };
        message?: string;
      };

      if (apiError?.response?.status === 401) {
        window.location.href = "/login";
        return;
      }

      setCartMessage(
        apiError?.response?.data?.message ||
          apiError?.message ||
          "Unable to add this product to your cart."
      );
    } finally {
      setAddingProductId("");
    }
  };
  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#080D18] text-white">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080D18]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href="/distributor-dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-[#E8B84D]"
          >
            <ArrowLeft size={18} />
            Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
              <Store size={19} />
            </div>
            <span className="text-sm font-black tracking-tight">
              DISTRIBUTOR <span className="text-[#E8B84D]">SHOP</span>
            </span>
            <Link
              href="/distributor-dashboard/cart"
              className="relative ml-3 flex h-10 items-center gap-2 rounded-xl border border-[#E8B84D]/25 bg-[#E8B84D]/10 px-3 text-xs font-bold text-[#F4CC75] transition hover:bg-[#E8B84D]/20"
            >
              <ShoppingCart size={17} />
              Cart
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8B84D] px-1 text-[10px] font-black text-[#101827]">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl border border-[#E8B84D]/20 bg-gradient-to-br from-[#17263D] via-[#111C2E] to-[#101827] p-6 sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#E8B84D]/[0.07] blur-3xl" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4CC75]">
              <ShieldCheck size={14} />
              Exclusive distributor access
            </div>

            <h1 className="mt-5 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">
              Your Wholesale <span className="text-[#E8B84D]">Shop</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
              Browse products and view your exclusive distributor prices.
              Minimum order quantities and stock availability are displayed
              on every product.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <ShieldCheck size={15} className="text-[#E8B84D]" />
                Private catalogue
              </span>
              <span className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <ShoppingBag size={15} className="text-[#E8B84D]" />
                Wholesale pricing
              </span>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-extrabold">Product Catalogue</h2>
              <p className="mt-1 text-xs text-slate-500">
                {total} distributor product{total === 1 ? "" : "s"} available
                in the catalogue
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
              <div className="relative flex-1 lg:w-[300px]">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => handleSearch(event.target.value)}
                  placeholder="Search products..."
                  className="h-12 w-full rounded-xl border border-white/10 bg-[#101827] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#E8B84D]/50"
                />
              </div>

              <select
                value={category}
                onChange={(event) => handleCategory(event.target.value)}
                className="h-12 rounded-xl border border-white/10 bg-[#101827] px-4 text-sm text-slate-300 outline-none focus:border-[#E8B84D]/50"
              >
                <option value="">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </span>
              <button
                type="button"
                onClick={loadProducts}
                className="inline-flex items-center gap-2 font-bold hover:text-white"
              >
                <RefreshCw size={15} />
                Retry
              </button>
            </div>
          )}

          {cartMessage && (
            <div className="mt-5 rounded-xl border border-[#E8B84D]/20 bg-[#E8B84D]/[0.07] px-4 py-3 text-sm text-[#F4CC75]">
              {cartMessage}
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
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-2/3 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-5 w-1/2 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-9 animate-pulse rounded bg-white/[0.06]" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#101827] px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8B84D]/10 text-[#E8B84D]">
                <Package size={30} />
              </div>
              <h3 className="mt-5 text-lg font-bold">
                No products found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                There are currently no products matching your search. Try
                another product name or category.
              </p>
              {(search || category) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("");
                    setPage(1);
                  }}
                  className="mt-5 rounded-xl bg-[#E8B84D] px-5 py-3 text-xs font-extrabold text-[#111827] transition hover:bg-[#F4CC75]"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => {
                  const image = product.productImages?.[0]?.url;
                  const inStock =
                    product.stockAvailability === "available";

                  return (
                    <article
                      key={product._id}
                      className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827] transition duration-300 hover:-translate-y-1 hover:border-[#E8B84D]/30 hover:shadow-xl hover:shadow-black/20"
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

                        <span
                          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider ${
                            inStock
                              ? "border border-emerald-400/20 bg-emerald-500/15 text-emerald-300"
                              : "border border-red-400/20 bg-red-500/15 text-red-300"
                          }`}
                        >
                          {inStock ? "Available" : "Out of stock"}
                        </span>
                      </div>

                      <div className="p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#E8B84D]">
                          {product.productCategory}
                        </p>

                        <h3 className="mt-2 min-h-[44px] text-sm font-bold leading-6 text-white">
                          {product.productName}
                        </h3>

                        <div className="mt-4 border-t border-white/[0.07] pt-4">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Distributor price
                          </p>
                          <p className="mt-1 text-xl font-black text-[#F4CC75]">
                            {formatPrice(Number(product.wholesalePrice) || 0)}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-3">
                          <span className="text-[10px] text-slate-500">
                            Minimum order
                          </span>
                          <span className="text-xs font-bold text-slate-200">
                            {product.minimumOrderQuantity} unit
                            {product.minimumOrderQuantity === 1 ? "" : "s"}
                          </span>
                        </div>

                        <div
                          className={`mt-3 flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-[10px] font-bold uppercase tracking-wider ${
                            inStock
                              ? "border-[#E8B84D]/20 bg-[#E8B84D]/[0.07] text-[#F4CC75]"
                              : "border-white/[0.07] bg-white/[0.03] text-slate-500"
                          }`}
                        >
                          <ShoppingBag size={14} />
                          {inStock
                            ? "Available for ordering"
                            : "Currently unavailable"}
                        </div>

                        <button
                          type="button"
                          disabled={!inStock || addingProductId === product._id}
                          onClick={() => handleAddToCart(product)}
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8B84D] px-4 py-3 text-xs font-extrabold text-[#101827] transition hover:bg-[#F4CC75] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ShoppingCart size={15} />
                          {addingProductId === product._id
                            ? "Adding..."
                            : "Add to Cart"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-6 sm:flex-row">
                <p className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="flex h-10 items-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-bold text-slate-300 transition hover:border-[#E8B84D]/30 hover:text-[#F4CC75] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="flex h-10 items-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-bold text-slate-300 transition hover:border-[#E8B84D]/30 hover:text-[#F4CC75] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <footer className="mt-12 border-t border-white/[0.07] py-6 text-center text-[10px] text-slate-600">
          Paint Domain Distributor Portal · Private Wholesale Catalogue
        </footer>
      </div>
    </main>
  );
}
