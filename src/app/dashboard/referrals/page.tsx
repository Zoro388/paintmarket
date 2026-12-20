"use client";

import { FormEvent, useMemo, useState } from "react";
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
    <div className="min-h-screen bg-brand-white p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* PAGE HEADER */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-bold text-brand-black md:text-3xl">
              Referral & Wallet Management
            </h1>

            <p className="mt-2 text-sm text-brand-mid">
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
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm font-semibold text-brand-black hover:bg-gray-50"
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
        <div className="flex flex-wrap gap-2 border-b border-brand-border">
          <button
            type="button"
            onClick={() => setActiveTab("referrals")}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "referrals"
                ? "border-brand-accent text-brand-black"
                : "border-transparent text-brand-mid"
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
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "withdrawals"
                ? "border-brand-accent text-brand-black"
                : "border-transparent text-brand-mid"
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
            <div className="rounded-xl border border-brand-border bg-white p-4">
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
                  className="rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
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
                  className="rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
                >
                  <option value="earnings">Sort by earnings</option>
                  <option value="orders">Sort by successful orders</option>
                  <option value="customers">Sort by referred customers</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-brand-border bg-white">
              <div className="flex flex-col justify-between gap-2 border-b border-brand-border p-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-bold text-brand-black">
                    Referral owners
                  </h2>
                  <p className="mt-1 text-xs text-brand-mid">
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
                    <table className="w-full min-w-[1050px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-brand-mid">
                        <tr>
                          <th className="px-4 py-4">Account</th>
                          <th className="px-4 py-4">Referral ID</th>
                          <th className="px-4 py-4">Role</th>
                          <th className="px-4 py-4">Customers</th>
                          <th className="px-4 py-4">Paid orders</th>
                          <th className="px-4 py-4">Total earned</th>
                          <th className="px-4 py-4">Reversed</th>
                          <th className="px-4 py-4">Net earnings</th>
                          <th className="px-4 py-4">Available balance</th>
                          <th className="px-4 py-4">Pending withdrawal</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-brand-border">
                        {referralOwners.map((owner) => (
                          <tr key={owner.userId} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <p className="font-semibold text-brand-black">
                                {owner.name || "Unnamed account"}
                              </p>
                              <p className="mt-1 text-xs text-brand-mid">
                                {owner.email}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold tracking-wider text-brand-black">
                                  {owner.referralId || "—"}
                                </span>

                                {owner.referralId && (
                                  <button
                                    type="button"
                                    title="Copy referral ID"
                                    onClick={() =>
                                      copyReferralId(owner.referralId)
                                    }
                                    className="rounded p-1 text-brand-mid hover:bg-gray-100"
                                  >
                                    <Copy size={14} />
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-4 capitalize">
                              {owner.role}
                            </td>

                            <td className="px-4 py-4">
                              {owner.uniqueReferredCustomers}
                            </td>

                            <td className="px-4 py-4">
                              {owner.successfulOrders}
                            </td>

                            <td className="px-4 py-4 font-medium">
                              {money(owner.totalEarned)}
                            </td>

                            <td className="px-4 py-4">
                              {money(owner.totalReversed)}
                            </td>

                            <td className="px-4 py-4 font-semibold text-green-700">
                              {money(owner.netReferralEarnings)}
                            </td>

                            <td className="px-4 py-4">
                              {money(owner.availableBalance)}
                            </td>

                            <td className="px-4 py-4">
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
            <div className="rounded-xl border border-brand-border bg-white p-4">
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
                  className="rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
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
                  className="rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
                >
                  <option value="all">All account roles</option>
                  <option value="customer">Customers</option>
                  <option value="painter">Painters</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-brand-border bg-white">
              <div className="border-b border-brand-border p-4">
                <h2 className="font-bold text-brand-black">
                  Withdrawal requests
                </h2>
                <p className="mt-1 text-xs text-brand-mid">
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
                    <table className="w-full min-w-[1150px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase text-brand-mid">
                        <tr>
                          <th className="px-4 py-4">Account</th>
                          <th className="px-4 py-4">Role</th>
                          <th className="px-4 py-4">Amount</th>
                          <th className="px-4 py-4">Bank details</th>
                          <th className="px-4 py-4">Requested</th>
                          <th className="px-4 py-4">Status</th>
                          <th className="px-4 py-4">Payment reference</th>
                          <th className="px-4 py-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-brand-border">
                        {visibleWithdrawals.map((item) => (
                          <tr key={item._id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <p className="font-semibold text-brand-black">
                                {getUserName(item.user)}
                              </p>
                              <p className="mt-1 text-xs text-brand-mid">
                                {getUserEmail(item.user)}
                              </p>
                            </td>

                            <td className="px-4 py-4 capitalize">
                              {item.userRole || "—"}
                            </td>

                            <td className="px-4 py-4 font-bold text-brand-black">
                              {money(item.amount)}
                            </td>

                            <td className="px-4 py-4">
                              <p className="font-semibold">
                                {item.bankName}
                              </p>
                              <p className="mt-1">
                                {item.accountNumber}
                              </p>
                              <p className="mt-1 text-xs text-brand-mid">
                                {item.accountName}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              {dateText(item.createdAt)}
                            </td>

                            <td className="px-4 py-4">
                              <StatusBadge status={item.status} />
                            </td>

                            <td className="px-4 py-4">
                              {item.paymentReference || "—"}
                            </td>

                            <td className="px-4 py-4">
                              {item.status === "pending" ? (
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openPayModal(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                                  >
                                    <CheckCircle2 size={14} />
                                    Mark paid
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openRejectModal(item)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                                  >
                                    <XCircle size={14} />
                                    Reject
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs text-brand-mid">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-brand-black">
                  {actionType === "pay"
                    ? "Confirm bank transfer"
                    : "Reject withdrawal"}
                </h2>

                <p className="mt-1 text-xs text-brand-mid">
                  {getUserName(selectedWithdrawal.user)} ·{" "}
                  {money(selectedWithdrawal.amount)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeActionModal}
                className="rounded-lg p-2 text-brand-mid hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mb-5 rounded-lg bg-gray-50 p-4 text-sm">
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
                  <label className="mb-2 block text-sm font-semibold">
                    Bank transfer reference *
                  </label>

                  <input
                    required
                    value={paymentReference}
                    onChange={(event) =>
                      setPaymentReference(event.target.value)
                    }
                    placeholder="Enter the actual transfer reference"
                    className="w-full rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Admin note (optional)
                  </label>

                  <textarea
                    value={adminNote}
                    onChange={(event) => setAdminNote(event.target.value)}
                    rows={3}
                    placeholder="Add an internal note if necessary"
                    className="w-full rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
                  />
                </div>

                <p className="text-xs text-brand-mid">
                  Only confirm this action after the bank transfer has
                  actually been completed. This will mark the withdrawal
                  as paid and finalize the reserved funds.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeActionModal}
                    className="rounded-lg border border-brand-border px-4 py-2 text-sm font-semibold"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={markPaidMutation.isPending}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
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
                  <label className="mb-2 block text-sm font-semibold">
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
                    className="w-full rounded-lg border border-brand-border px-3 py-3 text-sm outline-none focus:border-brand-accent"
                  />
                </div>

                <p className="text-xs text-brand-mid">
                  Rejecting this request will return the reserved amount
                  to the user's available wallet balance.
                </p>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeActionModal}
                    className="rounded-lg border border-brand-border px-4 py-2 text-sm font-semibold"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={rejectMutation.isPending}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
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
    <div className="rounded-xl border border-brand-border bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-brand-mid">{title}</p>
        <span className="rounded-lg bg-gray-100 p-2 text-brand-black">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-xl font-bold text-brand-black">{value}</p>

      <p className="mt-2 text-xs text-brand-mid">{description}</p>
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
    <div className="flex flex-col items-center justify-between gap-3 border-t border-brand-border p-4 sm:flex-row">
      <p className="text-xs text-brand-mid">
        Page {pagination.page} of {Math.max(1, pagination.totalPages)} ·{" "}
        {pagination.total} records
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onPrevious}
          disabled={pagination.page <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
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
          className="inline-flex items-center gap-1 rounded-lg border border-brand-border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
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
    <div className="flex items-center justify-center gap-3 p-12 text-sm text-brand-mid">
      <RefreshCw size={18} className="animate-spin" />
      Loading records...
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-12 text-center text-sm text-brand-mid">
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
    <div className="flex flex-col items-center gap-3 p-10 text-center">
      <p className="text-sm text-red-600">{message}</p>

      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg border border-brand-border px-4 py-2 text-sm font-semibold"
      >
        Try again
      </button>
    </div>
  );
}