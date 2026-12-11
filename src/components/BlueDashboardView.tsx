"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ShoppingCart,
  Tags,
  ArrowLeftRight,
  Plus,
  ChevronRight,
  MoreVertical,
  TrendingUp,
  BarChart2,
  Package,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

export interface LowStockItem {
  id: number;
  sku: string;
  name: string;
  stock: number;
  minStock: number;
  unit: string;
}

export interface CategorySummary {
  id: number;
  name: string;
  productCount: number;
}

interface BlueDashboardViewProps {
  userName: string;
  totalRevenue: number;
  totalTransactions: number;
  totalProducts: number;
  safeStockCount: number;
  lowStockCount: number;
  emptyStockCount: number;
  totalAssetValue: number;
  totalUsers: number;
  isRevenuePreview: boolean;
  lowStockProducts: LowStockItem[];
  categories: CategorySummary[];
  monthLabel: string;
}

type PeriodKey = "hari" | "minggu" | "bulan";
type ChartMode = "wave" | "bar";

const PERIOD_SERIES: Record<
  PeriodKey,
  {
    label: string;
    points: number[];
    labels: string[];
    minLabel: string;
    maxLabel: string;
    peakLeft: { index: number; tag: string; value: string };
    peakRight: { index: number; tag: string; value: string };
  }
> = {
  hari: {
    label: "Hari Ini",
    points: [32, 22, 68, 42, 58, 20, 62, 48],
    labels: ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00", "21:00", "Now"],
    minLabel: "Rp 180rb",
    maxLabel: "Rp 680rb",
    peakLeft: { index: 1, tag: "Min", value: "180rb" },
    peakRight: { index: 4, tag: "Puncak", value: "680rb" },
  },
  minggu: {
    label: "7 Hari",
    points: [45, 34, 78, 52, 70, 38, 84, 66],
    labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min", "Hari Ini"],
    minLabel: "Rp 980rb",
    maxLabel: "Rp 2,38jt",
    peakLeft: { index: 1, tag: "Rendah", value: "980rb" },
    peakRight: { index: 6, tag: "Tertinggi", value: "2,38jt" },
  },
  bulan: {
    label: "Bulan Ini",
    points: [38, 54, 48, 72, 64, 82, 76, 90],
    labels: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8"],
    minLabel: "Rp 3,2jt",
    maxLabel: "Rp 8,9jt",
    peakLeft: { index: 0, tag: "Awal", value: "3,2jt" },
    peakRight: { index: 7, tag: "Puncak", value: "8,9jt" },
  },
};

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildSmoothPath(points: number[], width: number, height: number) {
  const padX = 12;
  const padY = 18;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const coords = points.map((val, i) => ({
    x: padX + (i / (points.length - 1)) * usableW,
    y: padY + usableH - (val / 100) * usableH,
  }));

  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cpX = (curr.x + next.x) / 2;
    d += ` C ${cpX} ${curr.y}, ${cpX} ${next.y}, ${next.x} ${next.y}`;
  }

  const area = `${d} L ${coords[coords.length - 1].x} ${height} L ${coords[0].x} ${height} Z`;
  return { linePath: d, areaPath: area, coords };
}

export default function BlueDashboardView({
  userName,
  totalRevenue,
  totalTransactions,
  totalProducts,
  safeStockCount,
  lowStockCount,
  emptyStockCount,
  totalAssetValue,
  totalUsers,
  isRevenuePreview,
  lowStockProducts,
  categories,
  monthLabel,
}: BlueDashboardViewProps) {
  const router = useRouter();
  const [period, setPeriod] = useState<PeriodKey>("minggu");
  const [chartMode, setChartMode] = useState<ChartMode>("wave");
  const [searchTerm, setSearchTerm] = useState("");

  const activeSeries = PERIOD_SERIES[period];
  const { linePath, areaPath, coords } = buildSmoothPath(
    activeSeries.points,
    360,
    130
  );

  // Persentase kesehatan stok untuk grafik cincin
  const safePercent =
    totalProducts > 0 ? Math.round((safeStockCount / totalProducts) * 100) : 100;
  const alertPercent = totalProducts > 0 ? 100 - safePercent : 0;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safePercent / 100) * circumference;

  const alertTotal = lowStockCount + emptyStockCount;

  const filteredLowStock = lowStockProducts.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push("/produk");
    }
  }

  return (
    <div className="space-y-6">
      {/* TOP BAR: Tab Navigasi Cepat + Search + Lonceng Notifikasi */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <nav className="flex items-center gap-6 overflow-x-auto pb-1">
          <Link
            href="/dashboard"
            className="relative pb-2 text-sm font-bold text-[#2563EB] whitespace-nowrap"
          >
            Ringkasan
            <span className="absolute left-0 bottom-0 h-[3px] w-7 rounded-full bg-[#2563EB]" />
          </Link>
          <Link
            href="/kasir"
            className="pb-2 text-sm font-semibold text-slate-400 hover:text-[#2563EB] transition whitespace-nowrap"
          >
            Kasir POS
          </Link>
          <Link
            href="/produk"
            className="pb-2 text-sm font-semibold text-slate-400 hover:text-[#2563EB] transition whitespace-nowrap"
          >
            Produk
          </Link>
          <Link
            href="/laporan"
            className="pb-2 text-sm font-semibold text-slate-400 hover:text-[#2563EB] transition whitespace-nowrap"
          >
            Laporan
          </Link>
        </nav>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari produk menipis..."
              className="w-full rounded-full bg-[#F3F6FB] pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/30 transition"
            />
          </form>

          <Link
            href="/produk"
            title={
              alertTotal > 0
                ? `${alertTotal} produk perlu restock`
                : "Semua stok aman"
            }
            className="relative w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8] text-white shadow-md shadow-blue-500/25 flex items-center justify-center shrink-0 transition"
          >
            <Bell className="w-5 h-5" />
            {alertTotal > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FB923C] ring-2 ring-white" />
            )}
          </Link>
        </div>
      </header>

      {/* ROW 1: KARTU HERO GRADASI BIRU + KARTU CINCIN KESEHATAN STOK */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Kartu Hero Kiri (8 kolom) */}
        <div className="xl:col-span-8 rounded-[28px] bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] p-6 sm:p-7 text-white shadow-[0_20px_45px_-18px_rgba(37,99,235,0.55)] relative overflow-hidden">
          {/* Dekorasi cahaya lembut */}
          <div className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Statistik Kiri */}
            <div className="md:col-span-5 flex flex-col justify-between space-y-5">
              <div>
                <p className="text-xs font-bold tracking-wide text-[#FDE047] uppercase">
                  Omzet Penjualan
                </p>
                <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {formatRupiah(totalRevenue)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-blue-100/90">
                  Halo, {userName} • {totalUsers} akun aktif
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2 bg-white/12 rounded-xl px-3.5 py-2">
                  <span className="text-blue-100">Nilai Aset Stok</span>
                  <span className="font-bold text-white">
                    {formatRupiah(totalAssetValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-white/12 rounded-xl px-3.5 py-2">
                  <span className="text-blue-100">Total Transaksi</span>
                  <span className="font-bold text-white">
                    {totalTransactions} nota
                  </span>
                </div>
              </div>
            </div>

            {/* Grafik Gelombang Kanan */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">
                    Tren Pendapatan
                  </span>
                  {isRevenuePreview && (
                    <span className="text-[10px] font-semibold bg-white/20 text-white px-2 py-0.5 rounded-full">
                      Contoh
                    </span>
                  )}
                </div>

                {/* Switch Mode Grafik (Wave / Bar) */}
                <div className="flex items-center gap-1 bg-white/15 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => setChartMode("wave")}
                    title="Grafik Gelombang"
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      chartMode === "wave"
                        ? "bg-white text-[#2563EB]"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode("bar")}
                    title="Grafik Batang"
                    className={`p-1.5 rounded-lg transition cursor-pointer ${
                      chartMode === "bar"
                        ? "bg-white text-[#2563EB]"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    <BarChart2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {chartMode === "wave" ? (
                <div className="relative h-[136px] w-full">
                  <svg
                    viewBox="0 0 360 130"
                    className="w-full h-full overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="blueWaveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {/* Garis bantu horizontal putus-putus */}
                    <line
                      x1="0"
                      y1="35"
                      x2="360"
                      y2="35"
                      stroke="rgba(255,255,255,0.16)"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="0"
                      y1="75"
                      x2="360"
                      y2="75"
                      stroke="rgba(255,255,255,0.16)"
                      strokeDasharray="4 4"
                    />

                    {/* Area isi & garis gelombang */}
                    <path d={areaPath} fill="url(#blueWaveFill)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />

                    {/* Titik penanda 1 */}
                    <circle
                      cx={coords[activeSeries.peakLeft.index].x}
                      cy={coords[activeSeries.peakLeft.index].y}
                      r="5"
                      fill="#2563EB"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    {/* Titik penanda 2 */}
                    <circle
                      cx={coords[activeSeries.peakRight.index].x}
                      cy={coords[activeSeries.peakRight.index].y}
                      r="5"
                      fill="#FACC15"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                  </svg>

                  {/* Pill info melayang */}
                  <div className="pointer-events-none absolute top-2 left-[14%] rounded-xl bg-white/20 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold text-white border border-white/25">
                    {activeSeries.peakLeft.tag}: {activeSeries.peakLeft.value}
                  </div>
                  <div className="pointer-events-none absolute top-2 right-[12%] rounded-xl bg-white/25 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-[#FEF08A] border border-white/30">
                    {activeSeries.peakRight.tag}: {activeSeries.peakRight.value}
                  </div>
                </div>
              ) : (
                <div className="h-[136px] flex items-end justify-between gap-2 pt-4 pb-1 px-1">
                  {activeSeries.points.map((val, idx) => (
                    <div
                      key={activeSeries.labels[idx]}
                      className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <div
                        style={{ height: `${Math.max(16, val)}%` }}
                        className={`w-full max-w-[26px] rounded-t-lg transition-all ${
                          idx === activeSeries.peakRight.index
                            ? "bg-[#FACC15]"
                            : "bg-white/75 hover:bg-white"
                        }`}
                      />
                      <span className="text-[10px] text-blue-100">
                        {activeSeries.labels[idx]}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-2 text-center text-[11px] text-blue-100">
                Rentang {activeSeries.label}:{" "}
                <strong className="text-white">{activeSeries.minLabel}</strong>{" "}
                hingga{" "}
                <strong className="text-white">{activeSeries.maxLabel}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Kartu Kanan Atas: Grafik Cincin Kesehatan Stok (4 kolom) */}
        <div className="xl:col-span-4 rounded-[28px] bg-white border border-blue-100/80 p-6 shadow-[0_14px_38px_-18px_rgba(37,99,235,0.22)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              Kesehatan Stok
            </h2>
            <span className="text-xs font-medium text-slate-400">
              {monthLabel}
            </span>
          </div>

          {/* Cincin Progres */}
          <div className="my-4 flex items-center justify-center gap-5">
            <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                <defs>
                  <linearGradient id="ringBlue" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#EEF4FF"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="url(#ringBlue)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-500"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold text-[#2563EB]">
                  {totalProducts}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Produk
                </span>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#93C5FD]" />
          </div>

          <div className="flex items-center justify-center gap-4 text-xs font-semibold">
            <span className="text-slate-700">
              Aman <span className="text-[#2563EB]">{safePercent}%</span>
            </span>
            <span className="h-3.5 w-[2px] rounded-full bg-[#FACC15]" />
            <span className="text-slate-400">
              Restock <span className="text-slate-600">{alertPercent}%</span>
            </span>
          </div>
        </div>
      </section>

      {/* BARIS FILTER PERIODE (Mon / Tue / Wen versi KasirUMKM) */}
      <section className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-sm font-bold text-slate-800">
          Akses cepat &amp; pantauan inventori
        </p>

        <div className="flex items-center gap-2.5">
          {(["hari", "minggu", "bulan"] as PeriodKey[]).map((key) => {
            const active = period === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                className={`rounded-full px-5 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#38BDF8] to-[#2563EB] text-white shadow-md shadow-blue-500/30"
                    : "bg-[#F3F6FB] text-slate-500 hover:bg-blue-50 hover:text-[#2563EB]"
                }`}
              >
                {PERIOD_SERIES[key].label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ROW 2: AKSES CEPAT + STOK MENIPIS (KIRI) & KATEGORI PRODUK (KANAN) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Kolom Kiri (8 kolom) */}
        <div className="xl:col-span-8 space-y-5">
          {/* Kartu Akses Cepat (Gaya Training Type + Tombol Kuning Plus) */}
          <div className="rounded-[26px] bg-[#F5F8FE] border border-blue-100/60 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                Pintasan Operasional
              </h3>
              <span className="text-xs text-slate-400">
                Klik ikon untuk berpindah modul
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3.5">
                <Link
                  href="/kasir"
                  className="group flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-sm hover:shadow-md transition"
                >
                  <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#38BDF8] to-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
                    <ShoppingCart className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Kasir POS</p>
                    <p className="text-[11px] text-slate-400">Buat transaksi</p>
                  </div>
                </Link>

                <Link
                  href="/kategori"
                  className="group flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-sm hover:shadow-md transition"
                >
                  <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
                    <Tags className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Kategori</p>
                    <p className="text-[11px] text-slate-400">
                      {categories.length} grup aktif
                    </p>
                  </div>
                </Link>

                <Link
                  href="/stok"
                  className="group flex items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-sm hover:shadow-md transition"
                >
                  <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition">
                    <ArrowLeftRight className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Kelola Stok</p>
                    <p className="text-[11px] text-slate-400">
                      {alertTotal} perlu cek
                    </p>
                  </div>
                </Link>
              </div>

              {/* Tombol Kuning '+' menuju halaman Produk */}
              <Link
                href="/produk"
                title="Tambah Produk Baru"
                className="w-14 h-14 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-slate-900 flex items-center justify-center shadow-md shadow-amber-400/35 hover:scale-105 transition shrink-0"
              >
                <Plus className="w-6 h-6 stroke-[2.5]" />
              </Link>
            </div>
          </div>

          {/* Kartu Daftar Produk Perlu Restock (Gaya Clients) */}
          <div className="rounded-[26px] bg-[#F5F8FE] border border-blue-100/60 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                Perlu Restock ({alertTotal})
              </h3>
              <Link
                href="/produk"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-[#2563EB] transition"
              >
                <span>Lihat semua</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {filteredLowStock.length === 0 ? (
              <div className="rounded-2xl bg-white px-5 py-6 flex items-center gap-3 text-slate-500">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <p className="text-xs font-medium">
                  {searchTerm
                    ? "Tidak ada produk menipis yang cocok dengan pencarian."
                    : "Mantap! Semua stok produk saat ini berada di atas batas minimum."}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredLowStock.map((item) => {
                  const isEmpty = item.stock <= 0;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white px-4 py-3.5 flex items-center justify-between gap-3 shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isEmpty
                              ? "bg-rose-50 text-rose-500"
                              : "bg-amber-50 text-amber-600"
                          }`}
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-800 truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {item.sku} • Min. {item.minStock} {item.unit}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-xs font-bold text-slate-700">
                          {item.stock} {item.unit}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            isEmpty
                              ? "bg-rose-50 text-rose-600"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {isEmpty ? "Habis" : "Menipis"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan Bawah: Daftar Kategori Produk (Gaya Group) */}
        <div className="xl:col-span-4 rounded-[26px] bg-white border border-blue-100/80 p-5 sm:p-6 shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-slate-800">Kategori</h3>
              <Link
                href="/kategori"
                title="Kelola Kategori"
                className="w-8 h-8 rounded-full hover:bg-blue-50 text-slate-400 hover:text-[#2563EB] flex items-center justify-center transition"
              >
                <MoreVertical className="w-4 h-4" />
              </Link>
            </div>

            {categories.length === 0 ? (
              <div className="py-10 text-center text-slate-400 space-y-2">
                <Package className="w-8 h-8 mx-auto text-blue-200" />
                <p className="text-xs">Belum ada kategori terdaftar.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href="/kategori"
                    className="group flex items-center justify-between gap-3 p-2 -mx-2 rounded-2xl hover:bg-[#F5F8FE] transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#DBEAFE] to-[#BFDBFE] text-[#2563EB] font-bold text-sm flex items-center justify-center shrink-0">
                        {cat.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 group-hover:text-[#2563EB] truncate transition">
                          {cat.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {cat.productCount > 0
                            ? "Aktif di katalog produk"
                            : "Belum memiliki produk"}
                        </p>
                      </div>
                    </div>

                    {/* Lencana lingkaran biru jumlah produk */}
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#38BDF8] to-[#2563EB] text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-blue-500/25 shrink-0">
                      {cat.productCount}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/kategori"
            className="mt-6 w-full rounded-2xl bg-[#F3F6FB] hover:bg-[#2563EB] text-[#2563EB] hover:text-white py-2.5 text-xs font-bold text-center transition"
          >
            Kelola Semua Kategori
          </Link>
        </div>
      </section>
    </div>
  );
}