"use client";

import Link from "next/link";

export default function DistributorDashboardPage() {
  return (
    <main className="min-h-screen bg-[#F8F7F4] px-5 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl bg-white border border-gray-200 p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#A87925]">
            Paint Domain
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">
            Distributor Portal
          </h1>

          <p className="mt-3 text-gray-600">
            Welcome to your distributor account. Your dedicated wholesale
            dashboard and distributor shop will be available here.
          </p>

          <div className="mt-8 rounded-xl bg-[#F8F7F4] p-5">
            <h2 className="font-semibold text-gray-900">
              Distributor dashboard setup
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Your account has been created. We are setting up your
              distributor shopping and order management facilities.
            </p>
          </div>

          <Link
            href="/"
            className="mt-7 inline-flex rounded-lg bg-[#C59A46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#AD853B]"
          >
            Visit Paint Domain
          </Link>
        </div>
      </div>
    </main>
  );
}