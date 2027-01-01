"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Store,
  PackageCheck,
  ClipboardList,
  UserRound,
  ShieldCheck,
  Truck,
  Clock3,
  BarChart3,
  ArrowUpRight,
  LogOut,
  LockKeyhole,
  Menu,
  X,
  Sparkles,
  BadgeCheck,
  CircleCheck,
} from "lucide-react";

import {
  apiGetProfile,
  distributorGetMyOrders,
  type DistributorOrder,
} from "@/lib/userApi";
import { clearToken } from "@/lib/endpointRoute";

interface DistributorProfile {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  role?: string;
  isDistributorActive?: boolean;
  mustChangePassword?: boolean;
  createdAt?: string;
}

const menuItems = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    href: "/distributor-dashboard",
    active: true,
  },

  {
    label: "My Orders",
    icon: ClipboardList,
    href: "/distributor-dashboard/orders",
    active: false,
  },
  {
    label: "Order Tracking",
    icon: Truck,
    href: "/distributor-dashboard/orders",
    active: false,
  },
  {
    label: "My Profile",
    icon: UserRound,
    active: false,
  },
];

const overviewCards = [
  {
    title: "Total Orders",
    value: "Coming soon",
    description: "Your distributor orders will appear here.",
    icon: PackageCheck,
  },
  {
    title: "Order Spending",
    value: "Coming soon",
    description: "Your wholesale purchase summary.",
    icon: BarChart3,
  },
  {
    title: "Pending Deliveries",
    value: "Coming soon",
    description: "Keep track of orders on their way.",
    icon: Truck,
  },
  {
    title: "Order History",
    value: "Coming soon",
    description: "Your complete purchase records.",
    icon: Clock3,
  },
];

export default function DistributorDashboardPage() {
  const [profile, setProfile] = useState<DistributorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [orders, setOrders] = useState<DistributorOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const response = await apiGetProfile();

        const user =
          response?.user ??
          response?.profile ??
          response?.data?.user ??
          response?.data ??
          response;

        if (mounted) {
          setProfile(user);
        }
      } catch (error: unknown) {
        const apiError = error as {
          response?: {
            status?: number;
            data?: { code?: string };
          };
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
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadOrders = async () => {
      try {
        const response = await distributorGetMyOrders();
        if (mounted) setOrders(response?.orders || []);
      } catch (error: unknown) {
        const apiError = error as {
          response?: { status?: number };
        };

        if (apiError?.response?.status === 401) {
          clearToken();
          window.location.href = "/login";
        }
      } finally {
        if (mounted) setOrdersLoading(false);
      }
    };

    loadOrders();

    return () => {
      mounted = false;
    };
  }, []);

  const firstName = profile?.firstName || "Distributor";
  const fullName =
    `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim() ||
    "Distributor";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  const isActive = profile?.isDistributorActive !== false;

  const handleLogout = () => {
    clearToken();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-[#080D18] text-white">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[270px] flex-col border-r border-white/[0.07] bg-[#0C1424] lg:flex">
        <div className="border-b border-white/[0.07] px-7 py-7">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5C75E] to-[#B88725] text-[#111827] shadow-lg shadow-amber-500/10">
              <Store size={23} strokeWidth={2.4} />
            </div>

            <div>
              <p className="text-lg font-black tracking-tight">
                PAINT<span className="text-[#E8B84D]">DOMAIN</span>
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.25em] text-slate-500">
                Distributor Portal
              </p>
            </div>
          </Link>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href || "/distributor-dashboard"}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition ${
                    item.active
                      ? "border border-[#E8B84D]/20 bg-[#E8B84D]/10 font-semibold text-[#F4CC75]"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-[#F4CC75]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {item.label}
                  </span>
                  {!item.active && (
                    <ArrowUpRight size={14} className="text-slate-600" />
                  )}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/distributor-dashboard/shop"
            className="mt-2 flex items-center gap-3 rounded-xl border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-3.5 py-3 text-sm font-semibold text-[#F4CC75] transition hover:bg-[#E8B84D]/15"
          >
            <Store size={18} />
            Wholesale Shop
            <span className="ml-auto text-[9px] font-bold uppercase tracking-wider text-[#E8B84D]">
              Open
            </span>
          </Link>
        </div>

        <div className="mt-auto p-5">
          <div className="mb-4 rounded-2xl border border-[#E8B84D]/15 bg-gradient-to-br from-[#17243A] to-[#101827] p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
              <ShieldCheck size={19} />
            </div>
            <p className="text-sm font-bold text-white">
              Distributor Access
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Your private wholesale workspace is being prepared.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={18} />
            Sign out
          </button>

          <p className="mt-4 px-4 text-[10px] text-slate-600">
            Paint Domain Distributor Portal
          </p>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/70"
          />

          <aside className="absolute inset-y-0 left-0 flex w-[285px] flex-col border-r border-white/10 bg-[#0C1424]">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-6">
              <div>
                <p className="font-black">
                  PAINT<span className="text-[#E8B84D]">DOMAIN</span>
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-[0.2em] text-slate-500">
                  Distributor Portal
                </p>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="space-y-2 p-5">
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href || "/distributor-dashboard"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm transition ${
                      item.active
                        ? "bg-[#E8B84D]/10 font-semibold text-[#F4CC75]"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-[#F4CC75]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={18} />
                      {item.label}
                    </span>
                    {!item.active && (
                      <ArrowUpRight size={14} className="text-slate-600" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/distributor-dashboard/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="mx-5 mt-2 flex items-center gap-3 rounded-xl border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-4 py-3 text-sm font-semibold text-[#F4CC75]"
            >
              <Store size={18} />
              Wholesale Shop
              <span className="ml-auto text-[9px] font-bold uppercase text-[#E8B84D]">
                Open
              </span>
            </Link>

            <div className="mt-auto p-5">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main content */}
      <main className="min-h-screen lg:ml-[270px]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#080D18]/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-white/10 p-2.5 text-slate-300 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-sm font-bold text-white">
                Distributor Workspace
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Your wholesale business centre
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-white">
                {loading ? "Loading profile..." : fullName}
              </p>
              <p className="mt-1 text-[10px] text-slate-500">
                Distributor Account
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8B84D]/30 bg-[#E8B84D]/10 text-xs font-black text-[#F4CC75]">
              {loading ? "..." : initials || "D"}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          {/* Welcome hero */}
          <section className="relative overflow-hidden rounded-[26px] border border-[#E8B84D]/15 bg-gradient-to-br from-[#18263D] via-[#142137] to-[#101827] p-6 shadow-2xl shadow-black/20 sm:p-9 lg:p-11">
            <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-[#E8B84D]/10" />
            <div className="pointer-events-none absolute -right-8 -top-20 h-60 w-60 rounded-full border border-[#E8B84D]/10" />
            <div className="pointer-events-none absolute -bottom-32 right-28 h-64 w-64 rounded-full bg-[#E8B84D]/[0.05] blur-3xl" />

            <div className="relative z-10 max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E8B84D]/20 bg-[#E8B84D]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4CC75]">
                <Sparkles size={13} />
                Exclusive Distributor Access
              </div>

              <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
                Welcome back,
                <span className="block text-[#E8B84D]">
                  {loading ? "Distributor" : firstName}.
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                Welcome to your Paint Domain business workspace. Manage your
                wholesale purchases, follow your orders and stay connected
                with your distributor account from one place.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs font-semibold text-slate-200">
                  <BadgeCheck size={16} className="text-[#E8B84D]" />
                  Private Distributor Account
                </div>

                <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs font-semibold text-slate-200">
                  <ShieldCheck size={16} className="text-emerald-400" />
                  Protected Workspace
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 flex max-w-md items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 sm:mt-9">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
                <Store size={23} />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  Your wholesale destination
                </p>
                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                  A dedicated shopping experience for approved distributors.
                </p>
              </div>
            </div>
          </section>

          {/* Account status */}
          <section className="mt-7 grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <CircleCheck size={21} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  Account status
                </p>
                <p className={`mt-1 text-sm font-bold ${isActive ? "text-emerald-400" : "text-red-400"}`}>
                  {loading ? "Checking..." : isActive ? "Active" : "Suspended"}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                {loading ? "..." : isActive ? "ENABLED" : "DISABLED"}
              </span>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#101827] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
                <LockKeyhole size={21} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  Account security
                </p>
                <p className="mt-1 text-sm font-bold text-white">
                  Password protection
                </p>
              </div>
              <Link
                href="/distributor-dashboard/change-password"
                className="shrink-0 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold text-slate-300 transition hover:border-[#E8B84D]/40 hover:text-[#E8B84D]"
              >
                Manage
              </Link>
            </div>
          </section>

          {/* Business overview */}
          <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B84D]">
                  Business overview
                </p>
                <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                  Your distributor activity
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your business figures will appear here when ordering is activated.
                </p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[10px] font-semibold text-slate-500">
                Awaiting order activity
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {overviewCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="group rounded-2xl border border-white/[0.07] bg-[#101827] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#E8B84D]/25 hover:bg-[#131E30]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D] transition group-hover:bg-[#E8B84D]/15">
                        <Icon size={20} />
                      </div>
                      <ArrowUpRight size={17} className="text-slate-600" />
                    </div>

                    <p className="mt-6 text-xs font-semibold text-slate-400">
                      {card.title}
                    </p>
                    <p className="mt-2 text-xl font-extrabold text-white">
                      {ordersLoading
                        ? "..."
                        : card.title === "Total Orders"
                          ? orders.length
                          : card.title === "Order Spending"
                            ? new Intl.NumberFormat("en-NG", {
                                style: "currency",
                                currency: "NGN",
                                maximumFractionDigits: 0,
                              }).format(
                                orders
                                  .filter((order) => order.paymentStatus === "paid")
                                  .reduce((total, order) => total + Number(order.totalAmount || 0), 0)
                              )
                            : card.title === "Pending Deliveries"
                              ? orders.filter((order) =>
                                  ["processing", "confirmed", "ready", "shipped"].includes(order.orderStatus)
                                ).length
                              : orders.length}
                    </p>
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">
                      {card.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Workspace modules */}
          <section className="mt-10">
            <div className="mb-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B84D]">
                Your workspace
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                Everything in one place
              </h2>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#E8B84D]/20 bg-gradient-to-br from-[#17263D] to-[#101827] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
                  <Store size={23} />
                </div>
                <h3 className="mt-5 text-base font-bold text-white">
                  Exclusive Wholesale Shop
                </h3>
                <p className="mt-2 min-h-[60px] text-xs leading-6 text-slate-400">
                  Browse products reserved for distributors with dedicated
                  wholesale pricing and order quantities.
                </p>
                <Link
                  href="/distributor-dashboard/shop"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E8B84D] px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wider text-[#101827] transition hover:bg-[#F4CC75]"
                >
                  <Store size={14} />
                  Open Wholesale Shop
                </Link>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                  <PackageCheck size={23} />
                </div>
                <h3 className="mt-5 text-base font-bold text-white">
                  Order Management
                </h3>
                <p className="mt-2 min-h-[60px] text-xs leading-6 text-slate-400">
                  Review your purchases, check order progress and access your
                  order records.
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Clock3 size={13} />
                  Coming next
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#101827] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                  <UserRound size={23} />
                </div>
                <h3 className="mt-5 text-base font-bold text-white">
                  Business Profile
                </h3>
                <p className="mt-2 min-h-[60px] text-xs leading-6 text-slate-400">
                  Keep your distributor contact information and account
                  details up to date.
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Clock3 size={13} />
                  Coming next
                </div>
              </div>
            </div>
          </section>

          {/* Recent orders */}
          <section className="mt-10 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:px-7">
              <div>
                <h2 className="text-base font-extrabold text-white">
                  Recent orders
                </h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  Your latest distributor purchases and updates.
                </p>
              </div>

              <span className="rounded-lg border border-white/10 px-3 py-1.5 text-[10px] font-bold text-slate-500">
                Order history
              </span>
            </div>

            {ordersLoading ? (
              <div className="px-5 py-12 text-center text-sm text-slate-400">
                Loading your recent orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8B84D]/15 bg-[#E8B84D]/[0.06] text-[#E8B84D]">
                  <ClipboardList size={27} />
                </div>
                <h3 className="mt-5 text-sm font-bold text-white">
                  No orders yet
                </h3>
                <p className="mt-2 max-w-md text-xs leading-6 text-slate-500">
                  Your wholesale purchases will appear here.
                </p>
                <Link
                  href="/distributor-dashboard/shop"
                  className="mt-5 rounded-xl bg-[#E8B84D] px-5 py-3 text-xs font-black text-[#101827]"
                >
                  Visit wholesale shop
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {orders.slice(0, 5).map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 transition hover:bg-white/[0.02] sm:px-7"
                  >
                    <div className="min-w-0">
                      <p className="break-all text-xs font-bold text-white">
                        {order.paymentReference}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        {" · "}
                        {order.orderedProducts?.length || 0} product(s)
                      </p>
                      <p className="mt-1 text-[10px] capitalize text-slate-400">
                        Payment: {order.paymentStatus}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-black text-[#E8B84D]">
                          {new Intl.NumberFormat("en-NG", {
                            style: "currency",
                            currency: "NGN",
                            maximumFractionDigits: 0,
                          }).format(order.totalAmount || 0)}
                        </p>
                        <p className="mt-1 text-[10px] capitalize text-slate-400">
                          {order.orderStatus}
                        </p>
                      </div>
                      <Link
                        href={`/distributor-dashboard/orders/${order._id}`}
                        className="rounded-lg border border-[#E8B84D]/25 px-3 py-2 text-[10px] font-bold text-[#F4CC75] hover:bg-[#E8B84D]/10"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Profile summary */}
          <section className="mt-7 rounded-2xl border border-white/[0.07] bg-[#101827] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8B84D]/10 text-[#E8B84D]">
                  <UserRound size={22} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    Account information
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Your registered distributor details
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-bold text-emerald-400">
                {loading ? "Loading" : isActive ? "Account active" : "Account suspended"}
              </span>
            </div>

            <div className="mt-6 grid gap-5 border-t border-white/[0.07] pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Full name
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-200">
                  {loading ? "Loading..." : fullName}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Email address
                </p>
                <p className="mt-2 break-all text-sm font-semibold text-slate-200">
                  {loading ? "Loading..." : profile?.email || "Not available"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Phone number
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-200">
                  {loading ? "Loading..." : profile?.phoneNumber || "Not available"}
                </p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] py-6 text-center sm:flex-row sm:text-left">
            <p className="text-[10px] text-slate-600">
              © {new Date().getFullYear()} Paint Domain. Distributor Portal.
            </p>
            <p className="text-[10px] text-slate-600">
              Exclusive access for approved distributors.
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

