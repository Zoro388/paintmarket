"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiChangePassword } from "@/lib/userApi";
import { Lock, Eye, EyeOff, Loader2 } from "lucide-react";

export default function DistributorChangePasswordPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setError("Your new password must be different from the temporary password.");
      return;
    }

    try {
      setLoading(true);

      await apiChangePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setSuccess("Password changed successfully. Opening your distributor dashboard...");

      setTimeout(() => {
        router.replace("/distributor-dashboard");
      }, 1200);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change your password."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 outline-none focus:border-[#C59A46] focus:ring-1 focus:ring-[#C59A46]";

  return (
    <main className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F1E3] text-[#A87925]">
          <Lock size={23} />
        </div>

        <h1 className="text-2xl font-bold text-gray-900">
          Change your password
        </h1>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Your administrator created a temporary password for your account.
          Please create a new password before accessing the distributor portal.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Temporary password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  currentPassword: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="Enter your temporary password"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              New password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  newPassword: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="At least 8 characters"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Confirm new password
            </label>
            <input
              type={showPasswords ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  confirmPassword: e.target.value,
                }))
              }
              className={inputClass}
              placeholder="Enter your new password again"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((p) => !p)}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
          >
            {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
            {showPasswords ? "Hide passwords" : "Show passwords"}
          </button>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C59A46] px-5 py-3 font-semibold text-white transition hover:bg-[#AD853B] disabled:opacity-60"
          >
            {loading && <Loader2 size={17} className="animate-spin" />}
            {loading ? "Updating password..." : "Save new password"}
          </button>
        </form>
      </div>
    </main>
  );
}