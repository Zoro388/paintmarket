"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
} from "lucide-react";
import {
  distributorGetMyOrders,
  DistributorOrder,
} from "@/lib/userApi";

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const dateFormat = (date: string) =>
  new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyle = (status: string) => {
  switch (status) {
    case "paid":
    case "delivered":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "shipped":
    case "ready":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "cancelled":
    case "failed":
      return "bg-red-500/10 text-red-400 border-red-500/20";
    default:
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  }
};

export default function DistributorOrdersPage() {
  const [orders, setOrders] = useState<DistributorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await distributorGetMyOrders();
      setOrders(response?.orders || []);
    } catch (err: unknown) {
      const apiError = err as {
        response?: { status?: number; data?: { message?: string } };
      };

      if (apiError?.response?.status === 401) {
        window.location.href = "/login";
        return;
      }

      setError(
        apiError?.response?.data?.message ||
          "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <div className="min-h-screen bg-[#080D18] px-4 py-7 text-white sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/distributor-dashboard"
          className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-[#E8B84D]"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B84D]">
              Distributor workspace
            </p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              View your wholesale purchases and payment records.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <ClipboardList className="text-[#E8B84D]" size={22} />
            <p className="mt-4 text-xs text-slate-400">Total orders</p>
            <p className="mt-1 text-2xl font-black">
              {loading ? "..." : orders.length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <Package className="text-emerald-400" size={22} />
            <p className="mt-4 text-xs text-slate-400">Paid orders</p>
            <p className="mt-1 text-2xl font-black">
              {loading
                ? "..."
                : orders.filter((order) => order.paymentStatus === "paid").length}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
            <Truck className="text-blue-400" size={22} />
            <p className="mt-4 text-xs text-slate-400">Active orders</p>
            <p className="mt-1 text-2xl font-black">
              {loading
                ? "..."
                : orders.filter(
                    (order) =>
                      !["delivered", "cancelled"].includes(order.orderStatus)
                  ).length}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] py-20 text-center text-sm text-slate-400">
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8B84D]/10 text-[#E8B84D]">
              <ShoppingBag size={28} />
            </div>
            <h2 className="mt-5 text-lg font-bold">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
              Your distributor purchases will appear here after you complete
              checkout.
            </p>
            <Link
              href="/distributor-dashboard/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E8B84D] px-5 py-3 text-xs font-black text-[#101827] hover:bg-[#F4CC75]"
            >
              Visit wholesale shop
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition hover:border-[#E8B84D]/20 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Order reference
                    </p>
                    <p className="mt-2 break-all text-sm font-bold text-white">
                      {order.paymentReference}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Placed {dateFormat(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase ${statusStyle(order.paymentStatus)}`}>
                      Payment: {order.paymentStatus}
                    </span>
                    <span className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase ${statusStyle(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="my-5 border-t border-white/[0.07]" />

                <div className="space-y-3">
                  {(order.orderedProducts || []).slice(0, 2).map((item, index) => (
                    <div
                      key={`${order._id}-${index}`}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-200">
                          {item.productName}
                        </p>
                        <p className="mt-1 text-slate-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold text-slate-300">
                        {money(item.subtotal)}
                      </p>
                    </div>
                  ))}

                  {(order.orderedProducts || []).length > 2 && (
                    <p className="text-[11px] text-slate-500">
                      +{order.orderedProducts.length - 2} more product(s)
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
                  <div>
                    <p className="text-[10px] text-slate-500">Order total</p>
                    <p className="mt-1 text-lg font-black text-[#E8B84D]">
                      {money(order.totalAmount)}
                    </p>
                  </div>

                  <Link
                    href={`/distributor-dashboard/orders/${order._id}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E8B84D]/30 px-4 py-3 text-xs font-bold text-[#F4CC75] transition hover:bg-[#E8B84D]/10"
                  >
                    View order
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
