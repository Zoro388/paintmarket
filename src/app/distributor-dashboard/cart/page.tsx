"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  RefreshCw,
  Package,
  ShieldCheck,
} from "lucide-react";

import {
  distributorGetCart,
  distributorUpdateCartItem,
  distributorRemoveCartItem,
  distributorClearCart,
  distributorInitializeCheckout,
} from "@/lib/userApi";

interface DistributorCartProduct {
  _id: string;
  productName: string;
  productCategory: string;
  wholesalePrice: number;
  productImages?: { url: string }[];
  stockAvailability: "available" | "out_of_stock";
  minimumOrderQuantity: number;
}

interface DistributorCartItem {
  _id: string;
  product: DistributorCartProduct;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  minimumOrderQuantity: number;
}

interface DistributorCartData {
  items: DistributorCartItem[];
  itemCount: number;
  subtotal: number;
}

const formatNaira = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount || 0);

export default function DistributorCartPage() {
  const [cart, setCart] = useState<DistributorCartData>({
    items: [],
    itemCount: 0,
    subtotal: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyItem, setBusyItem] = useState("");
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const loadCart = useCallback(async () => {
    try {
      setError("");
      const response = await distributorGetCart();
      setCart(
        response?.cart || {
          items: [],
          itemCount: 0,
          subtotal: 0,
        }
      );
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Unable to load your distributor cart.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const updateQuantity = async (
    productId: string,
    quantity: number,
    minimum: number
  ) => {
    if (quantity < minimum) {
      setNotice(`Minimum order quantity for this product is ${minimum}.`);
      return;
    }

    try {
      setBusyItem(productId);
      setError("");
      setNotice("");
      await distributorUpdateCartItem(productId, quantity);
      await loadCart();
      setNotice("Cart quantity updated.");
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Could not update this quantity.";
      setError(message);
    } finally {
      setBusyItem("");
    }
  };

  const removeItem = async (productId: string) => {
    try {
      setBusyItem(productId);
      setError("");
      setNotice("");
      await distributorRemoveCartItem(productId);
      await loadCart();
      setNotice("Product removed from your cart.");
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Could not remove this product.";
      setError(message);
    } finally {
      setBusyItem("");
    }
  };

  const clearCart = async () => {
    if (!window.confirm("Are you sure you want to clear your distributor cart?")) {
      return;
    }

    try {
      setClearing(true);
      setError("");
      setNotice("");
      await distributorClearCart();
      await loadCart();
      setNotice("Your distributor cart has been cleared.");
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Could not clear your cart.";
      setError(message);
    } finally {
      setClearing(false);
    }
  };


  const handleCheckout = async () => {
    try {
      setCheckoutLoading(true);
      setError("");
      setNotice("");

      if (!cart.items.length) {
        setError("Your distributor cart is empty.");
        return;
      }

      const response = await distributorInitializeCheckout();

      if (!response?.success || !response?.checkoutLink) {
        throw new Error(
          response?.message || "Unable to initialize your payment."
        );
      }

      window.location.href = response.checkoutLink;
    } catch (err) {
      const message =
        (err as {
          response?: { data?: { message?: string } };
          message?: string;
        })?.response?.data?.message ||
        (err as { message?: string })?.message ||
        "Unable to start checkout. Please try again.";

      setError(message);
    } finally {
      setCheckoutLoading(false);
    }
  };
  return (
    <main className="min-h-screen bg-[#080D18] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/distributor-dashboard/shop"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition hover:text-[#E8B84D]"
            >
              <ArrowLeft size={17} />
              Continue shopping
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8B84D]/20 bg-[#E8B84D]/10 text-[#E8B84D]">
                <ShoppingCart size={23} />
              </div>
              <div>
                <h1 className="text-2xl font-black sm:text-3xl">
                  Distributor Cart
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Review your wholesale products and quantities.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Items in cart
            </p>
            <p className="mt-1 text-xl font-black text-[#E8B84D]">
              {cart.itemCount}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-5 rounded-xl border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-4 py-3 text-sm text-[#F4CC75]">
            {notice}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[350px] items-center justify-center">
            <div className="flex items-center gap-3 text-slate-400">
              <RefreshCw className="animate-spin" size={20} />
              Loading your cart...
            </div>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.08] bg-[#101827] px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8B84D]/10 text-[#E8B84D]">
              <ShoppingBag size={35} />
            </div>
            <h2 className="mt-6 text-xl font-bold">Your cart is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Browse the private distributor shop and add wholesale products
              to your cart.
            </p>
            <Link
              href="/distributor-dashboard/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#E8B84D] px-6 py-3 text-sm font-black text-[#101827] transition hover:bg-[#F4CC75]"
            >
              <ShoppingBag size={17} />
              Browse Distributor Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_350px]">
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-bold text-slate-300">
                  Your wholesale items ({cart.items.length})
                </p>
                <button
                  type="button"
                  onClick={clearCart}
                  disabled={clearing || !!busyItem}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  {clearing ? "Clearing..." : "Clear cart"}
                </button>
              </div>

              {cart.items.map((item) => {
                const product = item.product;
                const minimum =
                  item.minimumOrderQuantity ||
                  product.minimumOrderQuantity ||
                  1;
                const image = product.productImages?.[0]?.url;

                return (
                  <article
                    key={item._id}
                    className="rounded-2xl border border-white/[0.08] bg-[#101827] p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl border border-white/[0.07] bg-[#080D18] sm:w-28">
                        {image ? (
                          <img
                            src={image}
                            alt={product.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-600">
                            <Package size={32} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E8B84D]">
                              {product.productCategory}
                            </p>
                            <h2 className="mt-1 text-base font-bold text-white">
                              {product.productName}
                            </h2>
                            <p className="mt-2 text-xs text-slate-500">
                              Minimum order: {minimum} units
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(product._id)}
                            disabled={busyItem === product._id || clearing}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                            aria-label={`Remove ${product.productName}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              Wholesale unit price
                            </p>
                            <p className="mt-1 text-lg font-black text-[#F4CC75]">
                              {formatNaira(item.unitPrice)}
                            </p>
                          </div>

                          <div>
                            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              Quantity
                            </p>
                            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080D18] p-1">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    product._id,
                                    item.quantity - 1,
                                    minimum
                                  )
                                }
                                disabled={
                                  item.quantity <= minimum ||
                                  busyItem === product._id ||
                                  clearing
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={15} />
                              </button>
                              <span className="min-w-7 text-center text-sm font-black">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    product._id,
                                    item.quantity + 1,
                                    minimum
                                  )
                                }
                                disabled={
                                  busyItem === product._id || clearing
                                }
                                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8B84D] text-[#101827] transition hover:bg-[#F4CC75] disabled:opacity-40"
                                aria-label="Increase quantity"
                              >
                                <Plus size={15} />
                              </button>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              Item subtotal
                            </p>
                            <p className="mt-1 text-lg font-black text-white">
                              {formatNaira(item.subtotal)}
                            </p>
                          </div>
                        </div>

                        {busyItem === product._id && (
                          <p className="mt-3 text-xs text-[#E8B84D]">
                            Updating...
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="rounded-2xl border border-white/[0.08] bg-[#101827] p-5 lg:sticky lg:top-6">
              <h2 className="text-lg font-black">Order Summary</h2>
              <div className="mt-5 space-y-4">
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Total product units</span>
                  <span className="font-bold text-white">
                    {cart.itemCount}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-slate-400">
                  <span>Product lines</span>
                  <span className="font-bold text-white">
                    {cart.items.length}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Wholesale subtotal
                  </p>
                  <p className="mt-2 text-2xl font-black text-[#F4CC75]">
                    {formatNaira(cart.subtotal)}
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[#E8B84D]/15 bg-[#E8B84D]/[0.06] p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-[#E8B84D]"
                  />
                  <p className="text-xs leading-5 text-slate-300">
                    Distributor pricing is reserved for authorised distributor
                    accounts. Final prices will be checked again securely
                    before payment.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={checkoutLoading || cart.items.length === 0 || loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8B84D] px-5 py-4 text-sm font-black text-[#101827] transition hover:bg-[#F4CC75] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checkoutLoading ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Preparing Secure Checkout...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={17} />
                    Proceed to Payment
                  </>
                )}
              </button>

              <Link
                href="/distributor-dashboard/shop"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/[0.05] hover:text-white"
              >
                <ShoppingBag size={16} />
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
