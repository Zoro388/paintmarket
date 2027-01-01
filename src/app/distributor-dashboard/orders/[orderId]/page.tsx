"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";
import {
  distributorGetMyOrder,
  DistributorOrder,
} from "@/lib/userApi";

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const dateFormat = (date?: string | null) => {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const steps = [
  { key: "pending", label: "Order received", description: "Your order has been received." },
  { key: "processing", label: "Processing", description: "Your order is being prepared." },
  { key: "confirmed", label: "Confirmed", description: "Your order has been confirmed." },
  { key: "ready", label: "Ready", description: "Your order is ready for dispatch." },
  { key: "shipped", label: "Shipped", description: "Your order has been dispatched." },
  { key: "delivered", label: "Delivered", description: "Your order has been delivered." },
];

const statusStyle = (status: string) => {
  switch (status) {
    case "paid":
    case "delivered":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
    case "shipped":
    case "ready":
      return "border-blue-500/20 bg-blue-500/10 text-blue-400";
    case "failed":
    case "cancelled":
      return "border-red-500/20 bg-red-500/10 text-red-400";
    default:
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  }
};

export default function DistributorOrderDetailsPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;

  const [order, setOrder] = useState<DistributorOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    if (!orderId) return;

    setLoading(true);
    setError("");

    try {
      const response = await distributorGetMyOrder(orderId);
      setOrder(response?.order || null);

      if (!response?.order) {
        setError("The requested order could not be found.");
      }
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
          "Unable to load this order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const currentStep = order
    ? steps.findIndex((step) => step.key === order.orderStatus)
    : -1;

  return (
    <div className="min-h-screen bg-[#080D18] px-4 py-7 text-white sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/distributor-dashboard/orders"
          className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-[#E8B84D]"
        >
          <ArrowLeft size={16} />
          Back to my orders
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B84D]">
              Distributor workspace
            </p>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              Order Details
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Review your purchase, payment and delivery progress.
            </p>
          </div>

          <button
            type="button"
            onClick={loadOrder}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#101827] py-24 text-center text-sm text-slate-400">
            Loading order details...
          </div>
        ) : error || !order ? (
          <div className="rounded-2xl border border-red-500/20 bg-[#101827] px-5 py-16 text-center">
            <XCircle className="mx-auto text-red-400" size={36} />
            <h2 className="mt-4 text-lg font-bold">Unable to display order</h2>
            <p className="mt-2 text-sm text-slate-400">
              {error || "This order is unavailable."}
            </p>
            <button
              type="button"
              onClick={loadOrder}
              className="mt-6 rounded-xl bg-[#E8B84D] px-5 py-3 text-xs font-black text-[#101827]"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Payment reference
                  </p>
                  <p className="mt-2 break-all text-sm font-bold text-white">
                    {order.paymentReference}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Order placed: {dateFormat(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-full border px-3 py-2 text-[10px] font-bold uppercase ${statusStyle(order.paymentStatus)}`}>
                    Payment: {order.paymentStatus}
                  </span>
                  <span className={`rounded-full border px-3 py-2 text-[10px] font-bold uppercase ${statusStyle(order.orderStatus)}`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-4 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
                <div>
                  <CreditCard className="text-[#E8B84D]" size={20} />
                  <p className="mt-3 text-xs text-slate-500">Payment status</p>
                  <p className="mt-1 text-sm font-bold capitalize">
                    {order.paymentStatus}
                  </p>
                </div>

                <div>
                  <Package className="text-[#E8B84D]" size={20} />
                  <p className="mt-3 text-xs text-slate-500">Products ordered</p>
                  <p className="mt-1 text-sm font-bold">
                    {order.orderedProducts?.length || 0} item(s)
                  </p>
                </div>

                <div>
                  <Clock3 className="text-[#E8B84D]" size={20} />
                  <p className="mt-3 text-xs text-slate-500">Payment date</p>
                  <p className="mt-1 text-sm font-bold">
                    {order.paidAt ? dateFormat(order.paidAt) : "Awaiting payment"}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <Truck className="text-[#E8B84D]" size={21} />
                <div>
                  <h2 className="text-base font-black">Order progress</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Follow the current status of your order.
                  </p>
                </div>
              </div>

              {order.orderStatus === "cancelled" ? (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                  <XCircle className="mt-0.5 shrink-0 text-red-400" size={20} />
                  <div>
                    <p className="text-sm font-bold text-red-300">Order cancelled</p>
                    <p className="mt-1 text-xs text-slate-400">
                      This order has been cancelled. Please contact the company if you need assistance.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-0">
                  {steps.map((step, index) => {
                    const completed = currentStep >= index;
                    const active = currentStep === index;

                    return (
                      <div key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                        {index !== steps.length - 1 && (
                          <div
                            className={`absolute left-[11px] top-7 h-[calc(100%-14px)] w-px ${
                              currentStep > index
                                ? "bg-[#E8B84D]"
                                : "bg-white/10"
                            }`}
                          />
                        )}

                        <div className="relative z-10 shrink-0">
                          {completed ? (
                            <CheckCircle2
                              size={24}
                              className={active ? "text-[#E8B84D]" : "text-emerald-400"}
                            />
                          ) : (
                            <div className="h-6 w-6 rounded-full border-2 border-white/15 bg-[#101827]" />
                          )}
                        </div>

                        <div className="pt-0.5">
                          <p className={`text-sm font-bold ${completed ? "text-white" : "text-slate-500"}`}>
                            {step.label}
                            {active && (
                              <span className="ml-2 rounded-full bg-[#E8B84D]/10 px-2 py-1 text-[9px] font-bold uppercase text-[#E8B84D]">
                                Current
                              </span>
                            )}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-7">
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black">Products ordered</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Full breakdown of the items in this order.
                  </p>
                </div>
                <Package className="text-[#E8B84D]" size={22} />
              </div>

              <div className="space-y-4">
                {(order.orderedProducts || []).map((item, index) => (
                  <div
                    key={`${item.product || item.productName}-${index}`}
                    className="flex flex-wrap items-center gap-4 rounded-xl border border-white/[0.06] bg-[#080D18]/60 p-4"
                  >
                    {item.productImage ? (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="h-16 w-16 rounded-lg border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-white/[0.04] text-slate-500">
                        <Package size={25} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white">
                        {item.productName}
                      </p>
                      {item.productCategory && (
                        <p className="mt-1 text-xs text-slate-500">
                          {item.productCategory}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-slate-400">
                        {money(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>

                    <p className="text-sm font-black text-[#E8B84D]">
                      {money(item.subtotal)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-white/[0.07] pt-5">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-semibold">{money(order.subtotal)}</span>
                </div>

                <div className="flex justify-between gap-4 border-t border-white/[0.07] pt-4">
                  <span className="font-bold text-white">Total amount</span>
                  <span className="text-xl font-black text-[#E8B84D]">
                    {money(order.totalAmount)}
                  </span>
                </div>
              </div>
            </section>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/distributor-dashboard/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-xs font-bold text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D]"
              >
                <ArrowLeft size={15} />
                All orders
              </Link>

              <Link
                href="/distributor-dashboard/shop"
                className="rounded-xl bg-[#E8B84D] px-5 py-3 text-xs font-black text-[#101827] transition hover:bg-[#F4CC75]"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}