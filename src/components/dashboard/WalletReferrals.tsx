"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Wallet,
  Users,
  TrendingUp,
  Clock,
  Copy,
  ArrowDownToLine,
  ArrowUpRight,
  RefreshCw,
  History,
  Gift,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  apiGetMyWallet,
  apiGetMyWalletTransactions,
  apiGetMyReferralStats,
  apiGetMyReferralHistory,
  apiRequestWalletWithdrawal,
  apiGetMyWithdrawals,
} from "@/lib/userApi";

import { formatCurrency, formatDate } from "@/lib/utils";

type Tab = "overview" | "referrals" | "transactions" | "withdrawals";

interface WalletData {
  availableBalance: number;
  pendingWithdrawalBalance: number;
  lifetimeEarned: number;
  lifetimeWithdrawn: number;
  lifetimeSpent: number;
  isActive: boolean;
}

interface ReferralData {
  referralId: string;
  role: string;
  eligibleForReferralBonus: boolean;
  bonusPercentage: number;
  uniqueReferredCustomers: number;
  successfulReferralOrders: number;
  totalEarned: number;
  totalReversed: number;
  netReferralEarnings: number;
}

interface Transaction {
  _id: string;
  type: string;
  source?: string;
  amount: number;
  description?: string;
  reference?: string;
  status: string;
  createdAt: string;
}

interface ReferralHistoryItem {
  orderId: string;
  customerName: string;
  orderDate: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
  bonusPercentage: number;
  bonusAmount: number;
  bonusStatus: string;
}

interface Withdrawal {
  _id: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: string;
  paymentReference?: string;
  adminNote?: string;
  createdAt: string;
  paidAt?: string;
}

const inputClass =
  "w-full rounded-lg border border-brand-border bg-brand-black px-3 py-3 text-sm text-white outline-none transition focus:border-brand-accent";

const tabs: { id: Tab; label: string; icon: typeof Wallet }[] = [
  { id: "overview", label: "Overview", icon: Wallet },
  { id: "referrals", label: "Referrals", icon: Gift },
  { id: "transactions", label: "Transactions", icon: History },
  { id: "withdrawals", label: "Withdrawals", icon: ArrowDownToLine },
];

function amount(value?: number) {
  return formatCurrency(Number(value || 0));
}

function displayDate(value?: string) {
  if (!value) return "—";
  try {
    return formatDate(value);
  } catch {
    return new Date(value).toLocaleDateString();
  }
}

function statusClass(status?: string) {
  const value = String(status || "").toLowerCase();

  if (["paid", "completed", "credited", "approved"].includes(value)) {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
  }

  if (["pending", "reserved", "processing"].includes(value)) {
    return "border-amber-500/30 bg-amber-500/10 text-amber-400";
  }

  if (["rejected", "failed", "reversed", "released"].includes(value)) {
    return "border-red-500/30 bg-red-500/10 text-red-400";
  }

  return "border-white/10 bg-white/5 text-gray-300";
}

export default function WalletReferrals() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [withdrawalForm, setWithdrawalForm] = useState({
    amount: "",
    bankName: "",
    accountNumber: "",
    accountName: "",
  });

  const walletQuery = useQuery({
    queryKey: ["my-wallet"],
    queryFn: async () => {
      const response = await apiGetMyWallet();
      return response?.wallet as WalletData;
    },
  });

  const referralQuery = useQuery({
    queryKey: ["my-referral-stats"],
    queryFn: async () => {
      const response = await apiGetMyReferralStats();
      return response?.referral as ReferralData;
    },
  });

  const transactionQuery = useQuery({
    queryKey: ["my-wallet-transactions"],
    queryFn: async () => {
      const response = await apiGetMyWalletTransactions({
        page: 1,
        limit: 30,
      });
      return (response?.transactions || []) as Transaction[];
    },
    enabled: activeTab === "transactions" || activeTab === "overview",
  });

  const referralHistoryQuery = useQuery({
    queryKey: ["my-referral-history"],
    queryFn: async () => {
      const response = await apiGetMyReferralHistory({
        page: 1,
        limit: 30,
      });
      return (response?.history || []) as ReferralHistoryItem[];
    },
    enabled: activeTab === "referrals",
  });

  const withdrawalsQuery = useQuery({
    queryKey: ["my-wallet-withdrawals"],
    queryFn: async () => {
      const response = await apiGetMyWithdrawals({
        page: 1,
        limit: 30,
      });
      return (response?.withdrawals || []) as Withdrawal[];
    },
    enabled: activeTab === "withdrawals",
  });

  const wallet = walletQuery.data;
  const referral = referralQuery.data;

  const withdrawalMutation = useMutation({
    mutationFn: () =>
      apiRequestWalletWithdrawal({
        amount: Number(withdrawalForm.amount),
        bankName: withdrawalForm.bankName.trim(),
        accountNumber: withdrawalForm.accountNumber.trim(),
        accountName: withdrawalForm.accountName.trim(),
      }),
    onSuccess: (response) => {
      toast.success(response?.message || "Withdrawal request submitted.");
      setWithdrawalForm({
        amount: "",
        bankName: "",
        accountNumber: "",
        accountName: "",
      });

      queryClient.invalidateQueries({ queryKey: ["my-wallet"] });
      queryClient.invalidateQueries({ queryKey: ["my-wallet-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["my-wallet-withdrawals"] });
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Could not submit withdrawal request."
      );
    },
  });

  const recentTransactions = useMemo(
    () => (transactionQuery.data || []).slice(0, 5),
    [transactionQuery.data]
  );

  const copyReferralId = async () => {
    if (!referral?.referralId) {
      toast.error("Your referral ID is not available yet.");
      return;
    }

    try {
      await navigator.clipboard.writeText(referral.referralId);
      toast.success("Referral ID copied.");
    } catch {
      toast.error("Unable to copy referral ID.");
    }
  };

  const submitWithdrawal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amountValue = Number(withdrawalForm.amount);

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      toast.error("Enter a valid withdrawal amount.");
      return;
    }

    if (amountValue > Number(wallet?.availableBalance || 0)) {
      toast.error("Your available wallet balance is insufficient.");
      return;
    }

    if (!withdrawalForm.bankName.trim()) {
      toast.error("Enter your bank name.");
      return;
    }

    if (!/^\d{10}$/.test(withdrawalForm.accountNumber.trim())) {
      toast.error("Enter a valid 10-digit account number.");
      return;
    }

    if (!withdrawalForm.accountName.trim()) {
      toast.error("Enter the account holder's name.");
      return;
    }

    withdrawalMutation.mutate();
  };

  if (walletQuery.isLoading || referralQuery.isLoading) {
    return (
      <div className="flex min-h-[250px] items-center justify-center text-brand-accent">
        <Loader2 className="animate-spin" size={30} />
      </div>
    );
  }

  if (walletQuery.isError || referralQuery.isError) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
        <div className="flex items-center gap-2 text-red-300">
          <AlertCircle size={18} />
          <p className="font-semibold">Unable to load your wallet information.</p>
        </div>
        <p className="mt-2 text-sm text-gray-300">
          Please refresh the page. If the problem continues, contact support.
        </p>
        <button
          type="button"
          onClick={() => {
            walletQuery.refetch();
            referralQuery.refetch();
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-black"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  const summaryCards = [
    {
      label: "Available Balance",
      value: amount(wallet?.availableBalance),
      icon: Wallet,
      description: "Available to spend or withdraw",
    },
    {
      label: "Total Earnings",
      value: amount(wallet?.lifetimeEarned),
      icon: TrendingUp,
      description: "All wallet credits received",
    },
    {
      label: "Pending Withdrawals",
      value: amount(wallet?.pendingWithdrawalBalance),
      icon: Clock,
      description: "Funds reserved for withdrawal",
    },
    {
      label: "Total Withdrawn",
      value: amount(wallet?.lifetimeWithdrawn),
      icon: ArrowDownToLine,
      description: "Successfully paid withdrawals",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent">
          Account finances
        </p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Wallet & Referrals
        </h1>
        <p className="mt-2 text-sm text-brand-mid">
          Track your earnings, referral rewards and withdrawal activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-brand-border bg-brand-card p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-brand-mid">{card.label}</p>
                <Icon size={18} className="text-brand-accent" />
              </div>
              <p className="mt-4 break-words text-2xl font-bold text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-brand-mid">{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-brand-accent">
              <Gift size={18} />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Your referral ID
              </span>
            </div>

            <p className="mt-2 font-mono text-3xl font-bold tracking-[0.18em] text-white">
              {referral?.referralId || "Not available"}
            </p>

            <p className="mt-2 text-sm text-brand-mid">
              {referral?.eligibleForReferralBonus
                ? `Earn ${referral.bonusPercentage}% on eligible successful purchases made with your referral ID.`
                : "Your account is not currently eligible for referral rewards."}
            </p>
          </div>

          <button
            type="button"
            onClick={copyReferralId}
            disabled={!referral?.referralId}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Copy size={16} />
            Copy referral ID
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-brand-border pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-brand-mid">Referred customers</p>
            <p className="mt-1 text-xl font-bold text-white">
              {referral?.uniqueReferredCustomers || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-brand-mid">Successful referral orders</p>
            <p className="mt-1 text-xl font-bold text-white">
              {referral?.successfulReferralOrders || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-brand-mid">Net referral earnings</p>
            <p className="mt-1 text-xl font-bold text-brand-accent">
              {amount(referral?.netReferralEarnings)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl border border-brand-border bg-brand-card p-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:px-5 sm:text-sm ${
                active
                  ? "bg-brand-accent text-brand-black"
                  : "text-brand-mid hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <section className="rounded-xl border border-brand-border bg-brand-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">Wallet summary</h2>
              <Wallet size={18} className="text-brand-accent" />
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between gap-3">
                <span className="text-sm text-brand-mid">Available to use</span>
                <strong className="text-white">{amount(wallet?.availableBalance)}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-sm text-brand-mid">Pending withdrawals</span>
                <strong className="text-white">{amount(wallet?.pendingWithdrawalBalance)}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-sm text-brand-mid">Spent on orders</span>
                <strong className="text-white">{amount(wallet?.lifetimeSpent)}</strong>
              </div>
              <div className="flex justify-between gap-3 border-t border-brand-border pt-4">
                <span className="text-sm text-brand-mid">Referral bonus rate</span>
                <strong className="text-brand-accent">
                  {referral?.bonusPercentage || 0}%
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("withdrawals")}
              className="mt-6 w-full rounded-lg bg-brand-accent px-4 py-3 text-sm font-bold text-brand-black hover:opacity-90"
            >
              Request a withdrawal
            </button>
          </section>

          <section className="rounded-xl border border-brand-border bg-brand-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-white">Recent transactions</h2>
              <button
                type="button"
                onClick={() => setActiveTab("transactions")}
                className="text-xs font-semibold text-brand-accent hover:underline"
              >
                View all
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {recentTransactions.length === 0 ? (
                <p className="py-8 text-center text-sm text-brand-mid">
                  No wallet transactions yet.
                </p>
              ) : (
                recentTransactions.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between gap-3 border-b border-brand-border/60 pb-3 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium capitalize text-white">
                        {(item.description || item.type || "Wallet transaction").replaceAll("_", " ")}
                      </p>
                      <p className="mt-1 text-xs text-brand-mid">
                        {displayDate(item.createdAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-white">
                        {amount(item.amount)}
                      </p>
                      <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] capitalize ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {activeTab === "referrals" && (
        <section className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
          <div className="border-b border-brand-border p-5">
            <h2 className="font-semibold text-white">Referral order history</h2>
            <p className="mt-1 text-xs text-brand-mid">
              Orders placed using your referral ID and their reward status.
            </p>
          </div>

          {referralHistoryQuery.isLoading ? (
            <div className="flex justify-center p-10">
              <Loader2 className="animate-spin text-brand-accent" />
            </div>
          ) : (referralHistoryQuery.data || []).length === 0 ? (
            <p className="p-8 text-center text-sm text-brand-mid">
              No referral orders yet. Share your referral ID to start earning.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-brand-black/40 text-xs uppercase text-brand-mid">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Order total</th>
                    <th className="px-5 py-4">Reward</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {(referralHistoryQuery.data || []).map((item) => (
                    <tr key={item.orderId}>
                      <td className="px-5 py-4 font-mono text-xs text-white">
                        {item.orderId.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-5 py-4 text-white">{item.customerName || "Customer"}</td>
                      <td className="px-5 py-4 text-white">{amount(item.totalAmount)}</td>
                      <td className="px-5 py-4 font-semibold text-brand-accent">
                        {amount(item.bonusAmount)}
                        <span className="ml-1 text-xs text-brand-mid">
                          ({item.bonusPercentage}%)
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full border px-2 py-1 text-xs capitalize ${statusClass(item.bonusStatus)}`}>
                          {String(item.bonusStatus || "pending").replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-mid">
                        {displayDate(item.orderDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "transactions" && (
        <section className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
          <div className="border-b border-brand-border p-5">
            <h2 className="font-semibold text-white">Wallet transactions</h2>
            <p className="mt-1 text-xs text-brand-mid">
              Credits, order payments, withdrawal reservations and reversals.
            </p>
          </div>

          {transactionQuery.isLoading ? (
            <div className="flex justify-center p-10">
              <Loader2 className="animate-spin text-brand-accent" />
            </div>
          ) : (transactionQuery.data || []).length === 0 ? (
            <p className="p-8 text-center text-sm text-brand-mid">
              No transactions found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-brand-black/40 text-xs uppercase text-brand-mid">
                  <tr>
                    <th className="px-5 py-4">Description</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {(transactionQuery.data || []).map((item) => (
                    <tr key={item._id}>
                      <td className="max-w-[240px] px-5 py-4 text-white">
                        <p className="truncate">{item.description || "Wallet transaction"}</p>
                        {item.reference && (
                          <p className="mt-1 text-xs text-brand-mid">{item.reference}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 capitalize text-brand-mid">
                        {String(item.type).replaceAll("_", " ")}
                      </td>
                      <td className="px-5 py-4 font-semibold text-white">
                        {amount(item.amount)}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full border px-2 py-1 text-xs capitalize ${statusClass(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-mid">
                        {displayDate(item.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "withdrawals" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="h-fit rounded-xl border border-brand-border bg-brand-card p-5">
            <h2 className="font-semibold text-white">Request withdrawal</h2>
            <p className="mt-1 text-sm text-brand-mid">
              Available balance:{" "}
              <strong className="text-brand-accent">
                {amount(wallet?.availableBalance)}
              </strong>
            </p>

            <form onSubmit={submitWithdrawal} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-brand-mid">
                  Amount (₦)
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={withdrawalForm.amount}
                  onChange={(e) =>
                    setWithdrawalForm((current) => ({
                      ...current,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="Enter amount"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-brand-mid">
                  Bank name
                </label>
                <input
                  value={withdrawalForm.bankName}
                  onChange={(e) =>
                    setWithdrawalForm((current) => ({
                      ...current,
                      bankName: e.target.value,
                    }))
                  }
                  placeholder="e.g. GTBank"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-brand-mid">
                  10-digit account number
                </label>
                <input
                  inputMode="numeric"
                  maxLength={10}
                  value={withdrawalForm.accountNumber}
                  onChange={(e) =>
                    setWithdrawalForm((current) => ({
                      ...current,
                      accountNumber: e.target.value.replace(/\D/g, "").slice(0, 10),
                    }))
                  }
                  placeholder="0123456789"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-brand-mid">
                  Account name
                </label>
                <input
                  value={withdrawalForm.accountName}
                  onChange={(e) =>
                    setWithdrawalForm((current) => ({
                      ...current,
                      accountName: e.target.value,
                    }))
                  }
                  placeholder="Name on bank account"
                  className={inputClass}
                  required
                />
              </div>

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-200">
                Withdrawal requests are reviewed by the Paintdomain admin team.
                Your requested amount is reserved and cannot be spent while the
                request is pending. Processing normally takes 24–48 hours.
              </div>

              <button
                type="submit"
                disabled={
                  withdrawalMutation.isPending ||
                  !wallet?.isActive ||
                  Number(wallet?.availableBalance || 0) <= 0
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-accent px-4 py-3 text-sm font-bold text-brand-black hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {withdrawalMutation.isPending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ArrowUpRight size={16} />
                )}
                {withdrawalMutation.isPending
                  ? "Submitting..."
                  : "Submit withdrawal request"}
              </button>
            </form>
          </section>

          <section className="overflow-hidden rounded-xl border border-brand-border bg-brand-card">
            <div className="border-b border-brand-border p-5">
              <h2 className="font-semibold text-white">Withdrawal history</h2>
              <p className="mt-1 text-xs text-brand-mid">
                Track the progress of your withdrawal requests.
              </p>
            </div>

            {withdrawalsQuery.isLoading ? (
              <div className="flex justify-center p-10">
                <Loader2 className="animate-spin text-brand-accent" />
              </div>
            ) : (withdrawalsQuery.data || []).length === 0 ? (
              <p className="p-8 text-center text-sm text-brand-mid">
                You have not made a withdrawal request yet.
              </p>
            ) : (
              <div className="divide-y divide-brand-border">
                {(withdrawalsQuery.data || []).map((item) => (
                  <div key={item._id} className="space-y-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{amount(item.amount)}</p>
                        <p className="mt-1 text-xs text-brand-mid">
                          Requested {displayDate(item.createdAt)}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2.5 py-1 text-xs capitalize ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                      <p className="text-brand-mid">
                        Bank: <span className="text-white">{item.bankName}</span>
                      </p>
                      <p className="text-brand-mid">
                        Account: <span className="text-white">{item.accountNumber}</span>
                      </p>
                      <p className="text-brand-mid">
                        Name: <span className="text-white">{item.accountName}</span>
                      </p>
                      {item.paymentReference && (
                        <p className="text-brand-mid">
                          Payment ref: <span className="text-white">{item.paymentReference}</span>
                        </p>
                      )}
                    </div>

                    {item.adminNote && (
                      <p className="rounded-lg bg-white/5 p-3 text-xs text-brand-mid">
                        Admin note: {item.adminNote}
                      </p>
                    )}

                    {item.status === "paid" && (
                      <p className="flex items-center gap-2 text-xs text-emerald-400">
                        <CheckCircle2 size={14} />
                        Paid {item.paidAt ? `on ${displayDate(item.paidAt)}` : ""}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}