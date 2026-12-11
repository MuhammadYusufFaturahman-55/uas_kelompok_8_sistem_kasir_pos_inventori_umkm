"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  ArrowLeftRight,
  BarChart3,
  Receipt,
  LogOut,
  Store,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";

interface SidebarUser {
  name: string;
  email: string;
  role: "admin" | "kasir";
}

interface MenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Array<"admin" | "kasir">;
}

const MENU_ITEMS: MenuItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin"],
  },
  {
    label: "Kasir POS",
    href: "/kasir",
    icon: ShoppingCart,
    roles: ["admin", "kasir"],
  },
  {
    label: "Produk",
    href: "/produk",
    icon: Package,
    roles: ["admin"],
  },
  {
    label: "Kategori",
    href: "/kategori",
    icon: Tags,
    roles: ["admin"],
  },
  {
    label: "Stok",
    href: "/stok",
    icon: ArrowLeftRight,
    roles: ["admin"],
  },
  {
    label: "Laporan",
    href: "/laporan",
    icon: BarChart3,
    roles: ["admin"],
  },
  {
    label: "Transaksi",
    href: "/transaksi",
    icon: Receipt,
    roles: ["kasir"],
  },
];

export default function Sidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleMenus = MENU_ITEMS.filter((item) =>
    item.roles.includes(user.role)
  );

  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      {/* Tombol Hamburger Mobile */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu navigasi"
        className="lg:hidden fixed top-4 left-4 z-40 w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white shadow-lg shadow-blue-500/30 flex items-center justify-center cursor-pointer"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Backdrop Mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px]"
        />
      )}

      {/* Pembungkus Sidebar Full Layar */}
      <div
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen transition-all duration-300 shrink-0 ${
          collapsed ? "lg:w-[88px]" : "lg:w-[252px]"
        } w-[252px] ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <aside className="h-full w-full bg-gradient-to-b from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] lg:rounded-r-[28px] text-white flex flex-col justify-between shadow-[0_14px_35px_-12px_rgba(37,99,235,0.35)] select-none overflow-hidden">
          {/* Bagian Atas: Logo & Menu */}
          <div className="flex flex-col flex-1 min-h-0">
            {/* Header Logo */}
            <div className="h-22 px-5 pt-2 flex items-center justify-between">
              <Link
                href={user.role === "admin" ? "/dashboard" : "/kasir"}
                className="flex items-center gap-2.5 overflow-hidden"
              >
                <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#1E3A8A] flex items-center justify-center shrink-0 shadow-md shadow-amber-400/30">
                  <Store className="w-5 h-5" />
                </div>
                {!collapsed && (
                  <span className="font-extrabold text-xl tracking-tight whitespace-nowrap">
                    <span className="text-[#FDE047]">K</span>asir
                    <span className="font-semibold text-blue-100">UMKM</span>
                  </span>
                )}
              </Link>

              {/* Tutup Mobile */}
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="lg:hidden p-1.5 rounded-xl text-white/80 hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Toggle Collapse Desktop */}
              <button
                type="button"
                onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? "Perluas Sidebar" : "Kecilkan Sidebar"}
                className="hidden lg:flex w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white items-center justify-center transition cursor-pointer shrink-0"
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-4 h-4" />
                ) : (
                  <PanelLeftClose className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Daftar Navigasi */}
            <nav className="mt-5 flex-1 pl-4 space-y-2 overflow-y-auto overflow-x-hidden">
              {visibleMenus.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={`relative flex items-center h-13 pl-4 pr-4 transition-all duration-200 ${
                      isActive
                        ? "bg-white text-[#2563EB] rounded-l-full font-bold shadow-sm"
                        : "text-white/85 hover:text-white hover:bg-white/12 rounded-l-full font-medium"
                    } ${collapsed ? "justify-center pl-0 pr-0" : ""}`}
                  >
                    {/* Lekukan halus atas & bawah agar menyatu ke background putih */}
                    {isActive && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-5 right-0 w-5 h-5"
                          style={{
                            background:
                              "radial-gradient(circle at 0 0, transparent 20px, #ffffff 20.5px)",
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-5 right-0 w-5 h-5"
                          style={{
                            background:
                              "radial-gradient(circle at 0 100%, transparent 20px, #ffffff 20.5px)",
                          }}
                        />
                      </>
                    )}

                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? "text-[#2563EB]" : "text-white/90"
                      }`}
                    />
                    {!collapsed && (
                      <span className="ml-3.5 text-sm tracking-wide whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Bagian Bawah: Info Akun & Tombol Logout Pil */}
          <div className="p-4 space-y-3">
            <div
              className={`flex items-center gap-3 rounded-2xl bg-white/12 px-3 py-2.5 backdrop-blur-sm ${
                collapsed ? "justify-center px-1.5" : ""
              }`}
            >
              <div className="w-8 h-8 rounded-full bg-[#FACC15] text-[#1E3A8A] font-bold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-blue-100 capitalize truncate">
                    {user.role}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title={collapsed ? "Keluar" : undefined}
              className={`w-full flex items-center justify-center gap-2.5 rounded-full bg-[#1E3A8A]/55 hover:bg-[#1E3A8A]/80 text-white py-2.5 px-4 text-xs font-semibold tracking-wide transition cursor-pointer ${
                collapsed ? "px-0" : ""
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Keluar</span>}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}