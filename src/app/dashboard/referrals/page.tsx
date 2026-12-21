"use client";

import { type FormEvent, useMemo, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Wallet,
  Users,
  TrendingUp,
  Clock,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Copy,
  ArrowLeft,
  ArrowRight,
  X,
  Banknote,
  Gift,
} from "lucide-react";

import {
  adminGetReferralOverview,
  adminGetWithdrawals,
  adminMarkWithdrawalPaid,
  adminRejectWithdrawal,
} from "@/lib/adminApi";

type ReferralOwner = {
  userId: string;
  name: string;
  email: string;
  role: string;
  referralId: string;
  successfulOrders: number;
  uniqueReferredCustomers: number;
  totalEarned: number;
  totalReversed: number;
  netReferralEarnings: number;
  availableBalance: number;
  pendingWithdrawalBalance: number;
  lifetimeWithdrawn: number;
  lifetimeSpent: number;
};

type WithdrawalUser = {
  _id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  referralId?: string;
};

type Withdrawal = {
  _id: string;
  user: WithdrawalUser | string;
  userRole: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: "pending" | "paid" | "rejected";
  paymentReference?: string;
  adminNote?: string;
  rejectionReason?: string;
  createdAt: string;
  paidAt?: string;
  processedAt?: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const money = (value: number | undefined) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const dateText = (value?: string) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getUserName = (user: WithdrawalUser | string) => {
  if (!user || typeof user === "string") return "Unknown user";

  return (
    `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
    user.email ||
    "Unknown user"
  );
};

const getUserEmail = (user: WithdrawalUser | string) => {
  if (!user || typeof user === "string") return "—";
  return user.email || "—";
};

const getErrorMessage = (error: unknown) => {
  const err = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
    message?: string;
  };

  return (
    err?.response?.data?.message ||
    err?.message ||
    "Something went wrong. Please try again."
  );
};

export default function AdminReferralsPage() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<
    "referrals" | "withdrawals"
  >("referrals");

  const [referralSearch, setReferralSearch] = useState("");
  const [referralRole, setReferralRole] = useState("all");
  const [performance, setPerformance] = useState("earnings");
  const [referralPage, setReferralPage] = useState(1);

  const [withdrawalStatus, setWithdrawalStatus] = useState("pending");
  const [withdrawalRole, setWithdrawalRole] = useState("all");
  const [withdrawalPage, setWithdrawalPage] = useState(1);
  const [withdrawalSearch, setWithdrawalSearch] = useState("");

  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<Withdrawal | null>(null);

  const [actionType, setActionType] = useState<
    "pay" | "reject" | null
  >(null);

  const [paymentReference, setPaymentReference] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const referralQuery = useQuery({
    queryKey: [
      "admin-referral-overview",
      referralPage,
      referralRole,
      referralSearch,
      performance,
    ],
    queryFn: () =>
      adminGetReferralOverview({
        page: referralPage,
        limit: 20,
        role:
          referralRole === "all"
            ? undefined
            : (referralRole as "customer" | "painter" | "admin"),
        search: referralSearch.trim() || undefined,
        performance: performance as
          | "orders"
          | "earnings"
          | "customers",
      }),
    enabled: activeTab === "referrals",
  });

  const withdrawalQuery = useQuery({
    queryKey: [
      "admin-withdrawals",
      withdrawalPage,
      withdrawalStatus,
      withdrawalRole,
    ],
    queryFn: () =>
      adminGetWithdrawals({
        page: withdrawalPage,
        limit: 20,
        status:
          withdrawalStatus === "all"
            ? undefined
            : (withdrawalStatus as "pending" | "paid" | "rejected"),
        role:
          withdrawalRole === "all"
            ? undefined
            : (withdrawalRole as "customer" | "painter"),
      }),
    enabled: activeTab === "withdrawals",
  });

  const referralOwners: ReferralOwner[] =
    referralQuery.data?.referralOwners || [];

  const referralPagination: Pagination =
    referralQuery.data?.pagination || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    };

  const withdrawals: Withdrawal[] =
    withdrawalQuery.data?.withdrawals || [];

  const withdrawalPagination: Pagination =
    withdrawalQuery.data?.pagination || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    };

  const visibleWithdrawals = useMemo(() => {
    const search = withdrawalSearch.trim().toLowerCase();

    if (!search) return withdrawals;

    return withdrawals.filter((item) => {
      const name = getUserName(item.user).toLowerCase();
      const email = getUserEmail(item.user).toLowerCase();

      return (
        name.includes(search) ||
        email.includes(search) ||
        item.bankName?.toLowerCase().includes(search) ||
        item.accountNumber?.includes(search) ||
        item.accountName?.toLowerCase().includes(search)
      );
    });
  }, [withdrawals, withdrawalSearch]);

  const markPaidMutation = useMutation({
    mutationFn: () => {
      if (!selectedWithdrawal) {
        throw new Error("No withdrawal selected.");
      }

      return adminMarkWithdrawalPaid(selectedWithdrawal._id, {
        paymentReference: paymentReference.trim(),
        adminNote: adminNote.trim(),
      });
    },
    onSuccess: (response) => {
      toast.success(
        response?.message || "Withdrawal marked as paid."
      );

      closeActionModal();

      queryClient.invalidateQueries({
        queryKey: ["admin-withdrawals"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin-referral-overview"],
      });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => {
      if (!selectedWithdrawal) {
        throw new Error("No withdrawal selected.");
      }

      return adminRejectWithdrawal(selectedWithdrawal._id, {
        reason: rejectionReason.trim(),
      });
    },
    onSuccess: (response) => {
      toast.success(
        response?.message ||
          "Withdrawal rejected and funds returned."
      );

      closeActionModal();

      queryClient.invalidateQueries({
        queryKey: ["admin-withdrawals"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin-referral-overview"],
      });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  function closeActionModal() {
    setSelectedWithdrawal(null);
    setActionType(null);
    setPaymentReference("");
    setAdminNote("");
    setRejectionReason("");
  }

  function openPayModal(withdrawal: Withdrawal) {
    setSelectedWithdrawal(withdrawal);
    setActionType("pay");
  }

  function openRejectModal(withdrawal: Withdrawal) {
    setSelectedWithdrawal(withdrawal);
    setActionType("reject");
  }

  function handlePaySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!paymentReference.trim()) {
      toast.error("Enter the bank transfer payment reference.");
      return;
    }

    markPaidMutation.mutate();
  }

  function handleRejectSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!rejectionReason.trim()) {
      toast.error("Enter a reason for rejecting this withdrawal.");
      return;
    }

    rejectMutation.mutate();
  }

  async function copyReferralId(referralId: string) {
    try {
      await navigator.clipboard.writeText(referralId);
      toast.success("Referral ID copied.");
    } catch {
      toast.error("Could not copy referral ID.");
    }
  }

  const totalReferralEarned = referralOwners.reduce(
    (sum, item) => sum + Number(item.totalEarned || 0),
    0
  );

  const totalAvailableBalance = referralOwners.reduce(
    (sum, item) => sum + Number(item.availableBalance || 0),
    0
  );

  const totalReferralOrders = referralOwners.reduce(
    (sum, item) => sum + Number(item.successfulOrders || 0),
    0
  );

  const pendingWithdrawalAmount = withdrawals
    .filter((item) => item.status === "pending")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 px-3 py-5 text-slate-800 sm:px-5 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1500px] space-y-7">
        {/* PAGE HEADER */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">
              Referral & Wallet Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Monitor referral performance and manage wallet withdrawals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              queryClient.invalidateQueries({
                queryKey: ["admin-referral-overview"],
              });

              queryClient.invalidateQueries({
                queryKey: ["admin-withdrawals"],
              });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-sky-100"
          >
            <RefreshCw size={16} />
            Refresh data
          </button>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Referral earnings"
            value={money(totalReferralEarned)}
            description="Total credited earnings on the current referral results page"
            icon={<Gift size={21} />}
          />

          <SummaryCard
            title="Available wallet balance"
            value={money(totalAvailableBalance)}
            description="Available balances on the current referral results page"
            icon={<Wallet size={21} />}
          />

          <SummaryCard
            title="Successful referral orders"
            value={totalReferralOrders.toLocaleString("en-NG")}
            description="Paid orders on the current referral results page"
            icon={<TrendingUp size={21} />}
          />

          <SummaryCard
            title="Pending withdrawals"
            value={money(pendingWithdrawalAmount)}
            description="Pending requests on the current withdrawal results page"
            icon={<Clock size={21} />}
          />
        </div>

        {/* TABS */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("referrals")}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
              activeTab === "referrals"
                ? "border-sky-600 bg-sky-50 text-sky-800 shadow-sm"
                : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Users size={17} />
              Referral owners
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("withdrawals")}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
              activeTab === "withdrawals"
                ? "border-sky-600 bg-sky-50 text-sky-800 shadow-sm"
                : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Banknote size={17} />
              Withdrawals
            </span>
          </button>
        </div>

        {/* REFERRALS TAB */}
        {activeTab === "referrals" && (
          <section className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mid"
                  />

                  <input
                    type="search"
                    value={referralSearch}
                    onChange={(event) => {
                      setReferralSearch(event.target.value);
                      setReferralPage(1);
                    }}
                    placeholder="Search name, email or referral ID"
                    className="w-full rounded-lg border border-brand-border py-3 pl-10 pr-3 text-sm outline-none focus:border-brand-accent"
                  />
                </div>

                <select
                  value={referralRole}
                  onChange={(event) => {
                    setReferralRole(event.target.value);
                    setReferralPage(1);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="all">All account roles</option>
                  <option value="customer">Customers</option>
                  <option value="painter">Painters</option>
                  <option value="admin">Admins</option>
                </select>

                <select
                  value={performance}
                  onChange={(event) => {
                    setPerformance(event.target.value);
                    setReferralPage(1);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="earnings">Sort by earnings</option>
                  <option value="orders">Sort by successful orders</option>
                  <option value="customers">Sort by referred customers</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-200 bg-slate-50/80 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900">
                    Referral owners
                  </h2>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {referralPagination.total.toLocaleString("en-NG")} accounts found
                  </p>
                </div>
              </div>

              {referralQuery.isLoading ? (
                <LoadingState />
              ) : referralQuery.isError ? (
                <ErrorState
                  message={getErrorMessage(referralQuery.error)}
                  onRetry={() => referralQuery.refetch()}
                />
              ) : referralOwners.length === 0 ? (
                <EmptyState message="No referral accounts found." />
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm text-slate-700">
                      <thead className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        <tr>
                          <th className="px-4 py-4 text-slate-700">Account</th>
                          <th className="px-4 py-4 text-slate-700">Referral ID</th>
                          <th className="px-4 py-4 text-slate-700">Role</th>
                          <th className="px-4 py-4 text-slate-700">Customers</th>
                          <th className="px-4 py-4 text-slate-700">Paid orders</th>
                          <th className="px-4 py-4 text-slate-700">Total earned</th>
                          <th className="px-4 py-4 text-slate-700">Reversed</th>
                          <th className="px-4 py-4 text-slate-700">Net earnings</th>
                          <th className="px-4 py-4 text-slate-700">Available balance</th>
                          <th className="px-4 py-4 text-slate-700">Pending withdrawal</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {referralOwners.map((owner) => (
                          <tr key={owner.userId} className="transition-colors hover:bg-sky-50/50">
                            <td className="px-4 py-4 text-slate-700">
                              <p className="font-semibold text-slate-900">
                                {owner.name || "Unnamed account"}
                              </p>
                              <p className="mt-1 text-xs font-medium text-slate-500">
                                {owner.email}
                              </p>
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              <div className="flex items-center gap-2">
                                <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold tracking-wider text-slate-800">
                                  {owner.referralId || "—"}
                                </span>

                                {owner.referralId && (
                                  <button
                                    type="button"
                                    title="Copy referral ID"
                                    onClick={() =>
                                      copyReferralId(owner.referralId)
                                    }
                                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                                  >
                                    <Copy size={14} />
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-4 font-medium capitalize text-slate-700">
                              {owner.role}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {owner.uniqueReferredCustomers}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {owner.successfulOrders}
                            </td>

                            <td className="px-4 py-4 font-semibold text-slate-800">
                              {money(owner.totalEarned)}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {money(owner.totalReversed)}
                            </td>

                            <td className="px-4 py-4 font-bold text-emerald-700">
                              {money(owner.netReferralEarnings)}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {money(owner.availableBalance)}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {money(owner.pendingWithdrawalBalance)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <PaginationControls
                    pagination={referralPagination}
                    onPrevious={() =>
                      setReferralPage((page) => Math.max(1, page - 1))
                    }
                    onNext={() =>
                      setReferralPage((page) =>
                        Math.min(referralPagination.totalPages, page + 1)
                      )
                    }
                  />
                </>
              )}
            </div>
          </section>
        )}

        {/* WITHDRAWALS TAB */}
        {activeTab === "withdrawals" && (
          <section className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mid"
                  />

                  <input
                    type="search"
                    value={withdrawalSearch}
                    onChange={(event) =>
                      setWithdrawalSearch(event.target.value)
                    }
                    placeholder="Search name, email or bank details"
                    className="w-full rounded-lg border border-brand-border py-3 pl-10 pr-3 text-sm outline-none focus:border-brand-accent"
                  />
                </div>

                <select
                  value={withdrawalStatus}
                  onChange={(event) => {
                    setWithdrawalStatus(event.target.value);
                    setWithdrawalPage(1);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="pending">Pending withdrawals</option>
                  <option value="paid">Paid withdrawals</option>
                  <option value="rejected">Rejected withdrawals</option>
                  <option value="all">All withdrawals</option>
                </select>

                <select
                  value={withdrawalRole}
                  onChange={(event) => {
                    setWithdrawalRole(event.target.value);
                    setWithdrawalPage(1);
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="all">All account roles</option>
                  <option value="customer">Customers</option>
                  <option value="painter">Painters</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-slate-50/80 p-5">
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  Withdrawal requests
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {withdrawalPagination.total.toLocaleString("en-NG")} requests found
                </p>
              </div>

              {withdrawalQuery.isLoading ? (
                <LoadingState />
              ) : withdrawalQuery.isError ? (
                <ErrorState
                  message={getErrorMessage(withdrawalQuery.error)}
                  onRetry={() => withdrawalQuery.refetch()}
                />
              ) : visibleWithdrawals.length === 0 ? (
                <EmptyState message="No withdrawal requests match these filters." />
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1150px] text-left text-sm text-slate-700">
                      <thead className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        <tr>
                          <th className="px-4 py-4 text-slate-700">Account</th>
                          <th className="px-4 py-4 text-slate-700">Role</th>
                          <th className="px-4 py-4 text-slate-700">Amount</th>
                          <th className="px-4 py-4 text-slate-700">Bank details</th>
                          <th className="px-4 py-4 text-slate-700">Requested</th>
                          <th className="px-4 py-4 text-slate-700">Status</th>
                          <th className="px-4 py-4 text-slate-700">Payment reference</th>
                          <th className="px-4 py-4 text-slate-700">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {visibleWithdrawals.map((item) => (
                          <tr key={item._id} className="transition-colors hover:bg-sky-50/50">
                            <td className="px-4 py-4 text-slate-700">
                              <p className="font-semibold text-slate-900">
                                {getUserName(item.user)}
                              </p>
                              <p className="mt-1 text-xs font-medium text-slate-500">
                                {getUserEmail(item.user)}
                              </p>
                            </td>

                            <td className="px-4 py-4 font-medium capitalize text-slate-700">
                              {item.userRole || "—"}
                            </td>

                            <td className="px-4 py-4 font-bold text-slate-900">
                              {money(item.amount)}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              <p className="font-semibold">
                                {item.bankName}
                              </p>
                              <p className="mt-1">
                                {item.accountNumber}
                              </p>
                              <p className="mt-1 text-xs font-medium text-slate-500">
                                {item.accountName}
                              </p>
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {dateText(item.createdAt)}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              <StatusBadge status={item.status} />
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {item.paymentReference || "—"}
                            </td>

                            <td className="px-4 py-4 text-slate-700">
                              {item.status === "pending" ? (
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openPayModal(item)}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                                  >
                                    <CheckCircle2 size={14} />
                                    Mark paid
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openRejectModal(item)}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-100"
                                  >
                                    <XCircle size={14} />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs leading-5 text-slate-500">
                                  No action available
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <PaginationControls
                    pagination={withdrawalPagination}
                    onPrevious={() =>
                      setWithdrawalPage((page) => Math.max(1, page - 1))
                    }
                    onNext={() =>
                      setWithdrawalPage((page) =>
                        Math.min(withdrawalPagination.totalPages, page + 1)
                      )
                    }
                  />
                </>
              )}
            </div>
          </section>
        )}
      </div>

      {/* ACTION MODAL */}
      {selectedWithdrawal && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-2xl md:p-7">
            <div className="mb-5 flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {actionType === "pay"
                    ? "Confirm bank transfer"
                    : "Reject withdrawal"}
                </h2>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  {getUserName(selectedWithdrawal.user)} ·{" "}
                  {money(selectedWithdrawal.amount)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeActionModal}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p>
                <strong>Bank:</strong> {selectedWithdrawal.bankName}
              </p>
              <p className="mt-1">
                <strong>Account number:</strong>{" "}
                {selectedWithdrawal.accountNumber}
              </p>
              <p className="mt-1">
                <strong>Account name:</strong>{" "}
                {selectedWithdrawal.accountName}
              </p>
            </div>

            {actionType === "pay" ? (
              <form onSubmit={handlePaySubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Bank transfer reference *
                  </label>

                  <input
                    required
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(event.target.value)
                    }
                    placeholder="Enter the actual transfer reference"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Admin note (optional)
                  </label>

                  <textarea
                    value={adminNote}
                    onChange={(event) => setAdminNote(event.target.value)}
                    rows={3}
                    placeholder="Add an internal note if necessary"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                  />
                </div>

                <p className="text-xs leading-5 text-slate-500">
                  Only confirm this action after the bank transfer has
                  actually been completed. This will mark the withdrawal
                  as paid and finalize the reserved funds.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeActionModal}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={markPaidMutation.isPending}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {markPaidMutation.isPending
                      ? "Processing..."
                      : "Confirm paid"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRejectSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Reason for rejection *
                  </label>

                  <textarea
                    required
                    value={rejectionReason}
                    onChange={(event) =>
                      setRejectionReason(event.target.value)
                    }
                    rows={4}
                    placeholder="Explain why this withdrawal is being rejected"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                  />
                </div>

                <p className="text-xs leading-5 text-slate-500">
                  Rejecting this request will return the reserved amount
                  to the user's available wallet balance.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeActionModal}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={rejectMutation.isPending}
                    className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {rejectMutation.isPending
                      ? "Processing..."
                      : "Confirm rejection"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">{title}</p>
        <span className="rounded-xl bg-sky-50 p-3 text-sky-700 ring-1 ring-sky-100">
          {icon}
        </span>
      </div>

      <p className="mt-4 break-words text-2xl font-extrabold tracking-tight text-slate-900">{value}</p>

      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    pending: "bg-amber-50 text-amber-700",
    paid: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

function PaginationControls({
  pagination,
  onPrevious,
  onNext,
}: {
  pagination: Pagination;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 p-4 sm:flex-row">
      <p className="text-xs leading-5 text-slate-500">
        Page {pagination.page} of {Math.max(1, pagination.totalPages)} ·{" "}
        {pagination.total} records
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={pagination.page <= 1}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft size={14} />
          Previous
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={
            pagination.totalPages === 0 ||
            pagination.page >= pagination.totalPages
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center gap-3 p-12 text-sm font-medium text-slate-500">
      <RefreshCw size={18} className="animate-spin" />
      Loading records...
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-12 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 p-10 text-center text-slate-700">
      <p className="text-sm text-red-600">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
      >
        Try again
      </button>
    </div>
  );
}