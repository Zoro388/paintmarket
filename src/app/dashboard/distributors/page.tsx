
"use client";

import { FormEvent, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  ShieldCheck,
  ShieldOff,
  KeyRound,
  Copy,
  X,
  Loader2,
  Mail,
  Phone,
  UserRound,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  adminGetDistributors,
  adminCreateDistributor,
  adminUpdateDistributor,
  adminUpdateDistributorStatus,
  adminResetDistributorPassword,
} from "@/lib/userApi";

type Distributor = {
  _id?: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  isDistributorActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
};

type DistributorForm = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const EMPTY_FORM: DistributorForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
};

const inputClass =
  "w-full rounded-lg border border-brand-mid/30 bg-brand-raised px-4 py-3 text-sm text-white placeholder-brand-mid outline-none transition focus:border-brand-accent";

function getDistributorId(distributor: Distributor) {
  return distributor._id || distributor.id || "";
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error: unknown) {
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
}

export default function AdminDistributorsPage() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<
    "all" | "active" | "suspended"
  >("all");
  const [search, setSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editDistributor, setEditDistributor] =
    useState<Distributor | null>(null);

  const [form, setForm] = useState<DistributorForm>(EMPTY_FORM);

  const [credential, setCredential] = useState<{
    email: string;
    password: string;
  } | null>(null);

  const [showPassword, setShowPassword] = useState(false);

  const distributorsQuery = useQuery({
    queryKey: ["admin-distributors", page, status],
    queryFn: () =>
      adminGetDistributors({
        page,
        limit: 20,
        status: status === "all" ? undefined : status,
      }),
  });

  const distributors: Distributor[] =
    distributorsQuery.data?.distributors || [];

  const pagination: Pagination =
    distributorsQuery.data?.pagination || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    };

  const visibleDistributors = distributors.filter((item) => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return true;

    return (
      `${item.firstName} ${item.lastName}`
        .toLowerCase()
        .includes(searchText) ||
      item.email.toLowerCase().includes(searchText) ||
      item.phoneNumber.toLowerCase().includes(searchText)
    );
  });

  const createMutation = useMutation({
    mutationFn: () => adminCreateDistributor(form),

    onSuccess: (response) => {
      toast.success(
        response?.message || "Distributor account created."
      );

      setCreateOpen(false);
      setForm(EMPTY_FORM);

      setCredential({
        email: response.distributor.email,
        password: response.temporaryPassword,
      });

      setShowPassword(false);

      queryClient.invalidateQueries({
        queryKey: ["admin-distributors"],
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!editDistributor) {
        throw new Error("No distributor selected.");
      }

      return adminUpdateDistributor(
        getDistributorId(editDistributor),
        {
          firstName: form.firstName,
          lastName: form.lastName,
          phoneNumber: form.phoneNumber,
        }
      );
    },

    onSuccess: (response) => {
      toast.success(
        response?.message || "Distributor details updated."
      );

      setEditDistributor(null);
      setForm(EMPTY_FORM);

      queryClient.invalidateQueries({
        queryKey: ["admin-distributors"],
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      distributor,
      active,
    }: {
      distributor: Distributor;
      active: boolean;
    }) =>
      adminUpdateDistributorStatus(
        getDistributorId(distributor),
        active
      ),

    onSuccess: (response) => {
      toast.success(
        response?.message || "Distributor status updated."
      );

      queryClient.invalidateQueries({
        queryKey: ["admin-distributors"],
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (distributor: Distributor) =>
      adminResetDistributorPassword(
        getDistributorId(distributor)
      ),

    onSuccess: (response) => {
      setCredential({
        email: response.distributor.email,
        password: response.temporaryPassword,
      });

      setShowPassword(false);

      toast.success(
        response?.message || "Temporary password generated."
      );

      queryClient.invalidateQueries({
        queryKey: ["admin-distributors"],
      });
    },

    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setCreateOpen(true);
  }

  function openEditModal(distributor: Distributor) {
    setForm({
      firstName: distributor.firstName || "",
      lastName: distributor.lastName || "",
      email: distributor.email || "",
      phoneNumber: distributor.phoneNumber || "",
    });

    setEditDistributor(distributor);
  }

  function closeFormModal() {
    setCreateOpen(false);
    setEditDistributor(null);
    setForm(EMPTY_FORM);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.phoneNumber.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (createOpen && !form.email.trim()) {
      toast.error("Email address is required.");
      return;
    }

    if (createOpen) {
      createMutation.mutate();
    } else if (editDistributor) {
      updateMutation.mutate();
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied.`);
    } catch {
      toast.error("Unable to copy. Please copy it manually.");
    }
  }

  const isSaving =
    createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Distributors
          </h1>

          <p className="mt-1 text-sm text-brand-mid">
            Create and manage distributor accounts and access.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-black transition hover:bg-brand-accent-lt"
        >
          <Plus size={17} />
          Create Distributor
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-brand-mid/20 bg-brand-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-brand-mid">
                Total distributors
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {pagination.total}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
              <Users size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-brand-mid/20 bg-brand-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-brand-mid">
                Showing on this page
              </p>

              <p className="mt-2 text-2xl font-bold text-white">
                {visibleDistributors.length}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
              <UserRound size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-md items-center gap-2 rounded-lg border border-brand-mid/30 bg-brand-card px-4 py-3">
          <Search size={16} className="text-brand-mid" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or phone..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-brand-mid"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "active", "suspended"] as const).map(
            (filter) => (
              <button
                key={filter}
                onClick={() => {
                  setStatus(filter);
                  setPage(1);
                }}
                className={`rounded-lg border px-4 py-2 text-xs font-medium capitalize transition ${
                  status === filter
                    ? "border-brand-accent bg-brand-accent text-brand-black"
                    : "border-brand-mid/30 bg-brand-card text-brand-mid hover:text-white"
                }`}
              >
                {filter}
              </button>
            )
          )}

          <button
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["admin-distributors"],
              })
            }
            className="rounded-lg border border-brand-mid/30 bg-brand-card p-2.5 text-brand-mid transition hover:text-white"
            title="Refresh distributors"
          >
            <RefreshCw
              size={15}
              className={
                distributorsQuery.isFetching
                  ? "animate-spin"
                  : ""
              }
            />
          </button>
        </div>
      </div>

      {/* Distributor table */}
      <div className="overflow-hidden rounded-xl border border-brand-mid/20 bg-brand-card">
        {distributorsQuery.isLoading ? (
          <div className="flex min-h-52 items-center justify-center gap-3 text-sm text-brand-mid">
            <Loader2 size={20} className="animate-spin" />
            Loading distributors...
          </div>
        ) : distributorsQuery.isError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-400">
              {getErrorMessage(distributorsQuery.error)}
            </p>

            <button
              onClick={() => distributorsQuery.refetch()}
              className="mt-4 rounded-lg bg-brand-accent px-4 py-2 text-sm font-semibold text-brand-black"
            >
              Try again
            </button>
          </div>
        ) : visibleDistributors.length === 0 ? (
          <div className="p-12 text-center">
            <Users
              size={34}
              className="mx-auto mb-3 text-brand-mid"
            />

            <p className="font-semibold text-white">
              No distributors found
            </p>

            <p className="mt-1 text-sm text-brand-mid">
              {search
                ? "Try another search term."
                : "Create your first distributor account to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-sm">
              <thead>
                <tr className="border-b border-brand-mid/20 bg-brand-raised/60">
                  {[
                    "Distributor",
                    "Contact",
                    "Date created",
                    "Account status",
                    "Password status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-left text-xs font-semibold text-brand-mid"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {visibleDistributors.map((distributor) => (
                  <tr
                    key={getDistributorId(distributor)}
                    className="border-b border-brand-mid/10 transition hover:bg-brand-raised/40 last:border-0"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {distributor.firstName}{" "}
                        {distributor.lastName}
                      </p>

                      <p className="mt-1 text-xs text-brand-mid">
                        {distributor.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-brand-lt-gray">
                      <div className="flex items-center gap-2">
                        <Phone
                          size={13}
                          className="text-brand-mid"
                        />
                        {distributor.phoneNumber || "—"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-brand-mid">
                      {formatDate(distributor.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      {distributor.isDistributorActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-400">
                          <ShieldCheck size={13} />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400">
                          <ShieldOff size={13} />
                          Suspended
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {distributor.mustChangePassword ? (
                        <span className="text-xs text-amber-400">
                          Change required
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-400">
                          Updated
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            openEditModal(distributor)
                          }
                          title="Edit distributor"
                          className="rounded-lg border border-brand-mid/30 p-2 text-brand-mid transition hover:border-brand-accent hover:text-brand-accent"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          onClick={() =>
                            statusMutation.mutate({
                              distributor,
                              active:
                                !distributor.isDistributorActive,
                            })
                          }
                          disabled={statusMutation.isPending}
                          title={
                            distributor.isDistributorActive
                              ? "Suspend account"
                              : "Activate account"
                          }
                          className={`rounded-lg border border-brand-mid/30 p-2 transition ${
                            distributor.isDistributorActive
                              ? "text-red-400 hover:border-red-400"
                              : "text-emerald-400 hover:border-emerald-400"
                          }`}
                        >
                          {distributor.isDistributorActive ? (
                            <ShieldOff size={14} />
                          ) : (
                            <ShieldCheck size={14} />
                          )}
                        </button>

                        <button
                          onClick={() =>
                            resetPasswordMutation.mutate(
                              distributor
                            )
                          }
                          disabled={
                            resetPasswordMutation.isPending
                          }
                          title="Reset password"
                          className="rounded-lg border border-brand-mid/30 p-2 text-brand-mid transition hover:border-brand-accent hover:text-brand-accent"
                        >
                          <KeyRound size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!distributorsQuery.isLoading &&
          !distributorsQuery.isError &&
          pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-brand-mid/20 px-5 py-4">
              <p className="text-xs text-brand-mid">
                Page {pagination.page} of{" "}
                {pagination.totalPages}
              </p>

              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((current) => current - 1)
                  }
                  className="rounded-lg border border-brand-mid/30 px-4 py-2 text-xs text-brand-lt-gray disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((current) => current + 1)
                  }
                  className="rounded-lg border border-brand-mid/30 px-4 py-2 text-xs text-brand-lt-gray disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
      </div>

      {/* Create / Edit modal */}
      {(createOpen || editDistributor) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-brand-mid/30 bg-brand-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-mid/20 p-5">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {createOpen
                    ? "Create Distributor"
                    : "Edit Distributor"}
                </h2>

                <p className="mt-1 text-xs text-brand-mid">
                  {createOpen
                    ? "Generate a new distributor login account."
                    : "Update the distributor's contact information."}
                </p>
              </div>

              <button
                onClick={closeFormModal}
                className="rounded-lg p-2 text-brand-mid transition hover:bg-brand-raised hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex flex-col gap-4 p-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-brand-lt-gray">
                    First name *
                  </label>

                  <input
                    required
                    value={form.firstName}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        firstName: event.target.value,
                      }))
                    }
                    placeholder="First name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-brand-lt-gray">
                    Last name *
                  </label>

                  <input
                    required
                    value={form.lastName}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        lastName: event.target.value,
                      }))
                    }
                    placeholder="Last name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-brand-lt-gray">
                  Email address *
                </label>

                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mid"
                  />

                  <input
                    required
                    type="email"
                    disabled={Boolean(editDistributor)}
                    value={form.email}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        email: event.target.value,
                      }))
                    }
                    placeholder="distributor@example.com"
                    className={`${inputClass} pl-10 disabled:cursor-not-allowed disabled:opacity-50`}
                  />
                </div>

                {editDistributor && (
                  <p className="mt-1 text-[11px] text-brand-mid">
                    Email address cannot be changed here.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-brand-lt-gray">
                  Phone number *
                </label>

                <div className="relative">
                  <Phone
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-mid"
                  />

                  <input
                    required
                    value={form.phoneNumber}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        phoneNumber: event.target.value,
                      }))
                    }
                    placeholder="Phone number"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              {createOpen && (
                <div className="rounded-lg border border-brand-accent/20 bg-brand-accent/5 p-3">
                  <p className="text-xs leading-5 text-brand-mid">
                    A secure temporary password will be generated
                    automatically. You will be able to copy it after
                    the account is created.
                  </p>
                </div>
              )}

              <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="rounded-lg border border-brand-mid/30 px-5 py-3 text-sm text-brand-lt-gray transition hover:bg-brand-raised"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-black transition hover:bg-brand-accent-lt disabled:opacity-50"
                >
                  {isSaving && (
                    <Loader2
                      size={15}
                      className="animate-spin"
                    />
                  )}

                  {isSaving
                    ? "Saving..."
                    : createOpen
                      ? "Create Account"
                      : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Temporary credentials modal */}
      {credential && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-brand-mid/30 bg-brand-card p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
                  <KeyRound size={21} />
                </div>

                <h2 className="text-lg font-bold text-white">
                  Distributor login details
                </h2>

                <p className="mt-1 text-xs leading-5 text-brand-mid">
                  Copy these credentials and securely provide them
                  to the distributor.
                </p>
              </div>

              <button
                onClick={() => setCredential(null)}
                className="rounded-lg p-2 text-brand-mid hover:bg-brand-raised hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-brand-mid">
                  Login email
                </label>

                <div className="flex items-center gap-2 rounded-lg border border-brand-mid/30 bg-brand-raised p-3">
                  <span className="min-w-0 flex-1 break-all text-sm text-white">
                    {credential.email}
                  </span>

                  <button
                    onClick={() =>
                      copyText(credential.email, "Email")
                    }
                    className="shrink-0 rounded-md p-2 text-brand-accent hover:bg-brand-accent/10"
                    title="Copy email"
                  >
                    <Copy size={15} />
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-brand-mid">
                  Temporary password
                </label>

                <div className="flex items-center gap-2 rounded-lg border border-brand-mid/30 bg-brand-raised p-3">
                  <span className="min-w-0 flex-1 break-all font-mono text-sm text-white">
                    {showPassword
                      ? credential.password
                      : "••••••••••••••••"}
                  </span>

                  <button
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    className="shrink-0 rounded-md p-2 text-brand-mid hover:text-white"
                    title={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>

                  <button
                    onClick={() =>
                      copyText(
                        credential.password,
                        "Temporary password"
                      )
                    }
                    className="shrink-0 rounded-md p-2 text-brand-accent hover:bg-brand-accent/10"
                    title="Copy password"
                  >
                    <Copy size={15} />
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                <p className="text-xs leading-5 text-amber-300">
                  This password is displayed only when generated.
                  Keep it secure. The distributor must change it
                  before accessing the portal.
                </p>
              </div>

              <button
                onClick={() => setCredential(null)}
                className="w-full rounded-lg bg-brand-accent px-5 py-3 text-sm font-semibold text-brand-black transition hover:bg-brand-accent-lt"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
