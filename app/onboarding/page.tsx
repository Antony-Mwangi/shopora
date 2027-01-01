"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Store } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/shops/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopName }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(data.message ?? "Unable to create shop");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect to the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#F0FDF4] via-white to-[#EFF6FF] px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="flex justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#102A43]">
            <Store className="h-6 w-6 text-[#22C55E]" />
          </span>
        </div>
        <h1 className="mt-6 text-center text-3xl font-bold text-[#102A43]">
          Set up your shop
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">
          Create your tenant workspace to start using Shopora.
        </p>
        <form onSubmit={handleSubmit} className="mt-8">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}
          <label className="block text-sm font-medium text-[#1E293B]">
            Shop name
            <input
              type="text"
              required
              value={shopName}
              onChange={(event) => setShopName(event.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-slate-300 px-4 outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-[#22C55E]/20"
              placeholder="e.g. Antony Hardware"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="mt-6 h-12 w-full rounded-lg bg-[#16A34A] text-sm font-semibold text-white hover:bg-[#15803D] disabled:opacity-60"
          >
            {loading ? "Creating shop..." : "Create shop"}
          </button>
        </form>
      </div>
    </main>
  );
}
