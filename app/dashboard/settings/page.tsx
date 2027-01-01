"use client";

import { FormEvent, useEffect, useState } from "react";

type ShopSettings = {
  name: string;
  description: string;
  businessType: string;
  phone: string;
  email: string;
  location: string;
  logoUrl: string;
  currency: string;
  timezone: string;
};

const emptySettings: ShopSettings = {
  name: "",
  description: "",
  businessType: "",
  phone: "",
  email: "",
  location: "",
  logoUrl: "",
  currency: "KES",
  timezone: "Africa/Nairobi",
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<ShopSettings>(emptySettings);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/shops/settings")
      .then((response) => response.json())
      .then((data: { shop?: ShopSettings; message?: string }) => {
        if (data.shop) setSettings(data.shop);
        else setError(data.message ?? "Unable to load settings");
        setLoading(false);
      });
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved("");
    const response = await fetch("/api/shops/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to save settings");
    else setSaved(data.message ?? "Settings saved");
  }

  if (loading) return <p className="text-slate-500">Loading settings...</p>;
  return (
    <div>
      <h1 className="text-3xl font-bold text-[#102A43]">Shop settings</h1>
      <p className="mt-2 text-sm text-slate-500">Manage the business information used on receipts and throughout Shopora.</p>
      {error && <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {saved && <div role="status" className="mt-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">{saved}</div>}
      <form onSubmit={save} className="mt-7 grid gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        {([
          ["name", "Shop name"],
          ["description", "Description"],
          ["businessType", "Business type"],
          ["phone", "Phone number"],
          ["email", "Email address"],
          ["location", "Physical location"],
          ["logoUrl", "Logo URL"],
          ["currency", "Currency"],
          ["timezone", "Timezone"],
        ] as const).map(([field, label]) => (
          <label key={field} className="block text-sm font-medium text-[#1E293B]">{label}<input required={field === "name"} value={settings[field]} onChange={(event) => setSettings({ ...settings, [field]: event.target.value })} className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3" /></label>
        ))}
        <div className="sm:col-span-2"><button className="h-11 rounded-lg bg-[#16A34A] px-6 text-sm font-semibold text-white">Save settings</button></div>
      </form>
    </div>
  );
}
