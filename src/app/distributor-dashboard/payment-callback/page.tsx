"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  RefreshCw,
  ShoppingBag,
  LayoutDashboard,
} from "lucide-react";

import { distributorVerifyPayment } from "@/lib/userApi";

type PaymentResult = {
  status: "verifying" | "success" | "failed";
  message: string;
  orderId?: string;
};

export default function DistributorPaymentCallbackPage() {
  const verificationStarted = useRef(false);

  const [result, setResult] = useState<PaymentResult>({
    status: "verifying",
    message: "We are securely confirming your payment with Nomba.",
  });

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;

    const verifyPayment = async () => {
      const params = new URLSearchParams(window.location.search);
      const reference = params.get("reference");

      if (!reference) {
        setResult({
          status: "failed",
          message: "Payment reference is missing. We could not verify this transaction.",
        });
        return;
      }

      try {
        const response = await distributorVerifyPayment(reference);

        if (response?.success && response?.paid === true) {
          setResult({
            status: "success",
            message: response.message || "Your distributor payment has been confirmed.",
            orderId: response.orderId,
          });
        } else {
          setResult({
            status: "failed",
            message: response?.message || "Payment has not yet been confirmed. Please contact support if you were charged.",
          });
        }
      } catch (error) {
        const message =
          (error as {
            response?: { data?: { message?: string } };
          })?.response?.data?.message ||
          "We could not confirm your payment. Please contact support before attempting another payment.";

        setResult({ status: "failed", message });
      }
    };

    void verifyPayment();
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080D18] px-4 py-12 text-white">
      <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-[#101827] p-7 text-center shadow-2xl sm:p-10">
        {result.status === "verifying" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8B84D]/10 text-[#E8B84D]">
              <RefreshCw size={38} className="animate-spin" />
            </div>
            <h1 className="mt-7 text-2xl font-black sm:text-3xl">Verifying Payment</h1>
            <p className="mt-3 text-sm leading-7 text-slate-400">{result.message}</p>
            <p className="mt-5 text-xs text-slate-500">Please do not close this page.</p>
          </>
        )}

        {result.status === "success" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 size={44} />
            </div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Payment Successful</p>
            <h1 className="mt-3 text-2xl font-black sm:text-3xl">Order Confirmed!</h1>
            <p className="mt-4 text-sm leading-7 text-slate-400">{result.message}</p>

            {result.orderId && (
              <p className="mt-5 break-all rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-slate-400">
                Order ID: {result.orderId}
              </p>
            )}

            <p className="mt-5 text-sm text-slate-400">Your order is now being processed.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/distributor-dashboard" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E8B84D] px-5 py-4 text-sm font-black text-[#101827] hover:bg-[#F4CC75]">
                <LayoutDashboard size={17} />
                Dashboard
              </Link>
              <Link href="/distributor-dashboard/shop" className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-4 text-sm font-bold text-white hover:bg-white/5">
                <ShoppingBag size={17} />
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {result.status === "failed" && (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <XCircle size={44} />
            </div>
            <h1 className="mt-7 text-2xl font-black sm:text-3xl">Payment Not Confirmed</h1>
            <p className="mt-4 text-sm leading-7 text-slate-400">{result.message}</p>
            <p className="mt-4 text-xs leading-6 text-slate-500">
              If money was deducted from your account, do not pay again until the transaction has been checked.
            </p>
            <Link href="/distributor-dashboard" className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8B84D] px-5 py-4 text-sm font-black text-[#101827] hover:bg-[#F4CC75]">
              <LayoutDashboard size={17} />
              Return to Dashboard
            </Link>
          </>
        )}
      </section>
    </main>
  );
}