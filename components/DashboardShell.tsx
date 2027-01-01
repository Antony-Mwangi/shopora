"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  ShoppingCart,
  Store,
  Tags,
  UserCog,
  Users,
  X,
} from "lucide-react";

type DashboardShellProps = {
  shopName: string;
  userName: string;
  children: React.ReactNode;
};

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Inventory", href: "/dashboard/inventory", icon: Boxes },
  { label: "Categories", href: "/dashboard/categories", icon: Tags },
  { label: "Record Sale", href: "/dashboard/sales/new", icon: ShoppingCart },
  { label: "Sales History", href: "/dashboard/sales", icon: ReceiptText },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3 },
];

const managementNavigation = [
  { label: "Staff", href: "/dashboard/staff", icon: Users },
  { label: "Shop Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardShell({
  shopName,
  userName,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function navigationList(items: typeof navigation) {
    return items.map((item) => {
      const active =
        pathname === item.href ||
        (item.href !== "/dashboard" && pathname.startsWith(item.href));
      const Icon = item.icon;
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            active
              ? "bg-[#16A34A] text-white"
              : "text-slate-300 hover:bg-white/10 hover:text-white"
          } ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? item.label : undefined}
        >
          <Icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{item.label}</span>}
        </Link>
      );
    });
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <aside
        className={`fixed inset-y-0 left-0 z-50 hidden flex-col bg-[#102A43] text-white transition-[width] duration-300 lg:flex ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
              <Store className="h-5 w-5 text-[#22C55E]" />
            </span>
            {!collapsed && (
              <span className="text-xl font-bold">Shopora</span>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
        </div>
        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="mx-auto mt-3 rounded-lg p-2 text-slate-300 hover:bg-white/10"
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Main menu
            </p>
          )}
          <nav className="space-y-1">{navigationList(navigation)}</nav>
          {!collapsed && (
            <p className="mb-2 mt-7 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Management
            </p>
          )}
          <nav className="mt-2 space-y-1">
            {navigationList(managementNavigation)}
          </nav>
        </div>
        {!collapsed && (
          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-semibold">{shopName}</p>
            <p className="mt-1 truncate text-xs text-slate-400">{userName}</p>
          </div>
        )}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="relative flex h-full w-72 flex-col bg-[#102A43]">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Link href="/dashboard" className="flex items-center gap-2">
                <Store className="h-6 w-6 text-[#22C55E]" />
                <span className="text-xl font-bold">Shopora</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-slate-300"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-5">
              <p className="mb-2 px-3 text-xs font-semibold uppercase text-slate-400">
                Main menu
              </p>
              <nav className="space-y-1">{navigationList(navigation)}</nav>
              <p className="mb-2 mt-7 px-3 text-xs font-semibold uppercase text-slate-400">
                Management
              </p>
              <nav className="mt-2 space-y-1">
                {navigationList(managementNavigation)}
              </nav>
            </div>
          </aside>
        </div>
      )}

      <div className={`transition-[margin] duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-64"}`}>
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[#102A43] hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div>
              <p className="text-xs text-slate-500">Current shop</p>
              <p className="font-semibold text-[#102A43]">{shopName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>
            <Link
              href="/dashboard/settings"
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#102A43] hover:bg-slate-100 sm:flex"
            >
              <UserCog className="h-5 w-5" />
              {userName}
            </Link>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
              aria-label="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
