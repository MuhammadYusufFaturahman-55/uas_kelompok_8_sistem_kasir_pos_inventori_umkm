"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface RevenuePoint {
  label: string;
  amount: number;
}

export interface CategorySlice {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatShortRupiah(amount: number) {
  if (amount >= 1_000_000) return `Rp ${(amount / 1_000_000).toFixed(1)}jt`;
  if (amount >= 1_000) return `Rp ${Math.round(amount / 1_000)}rb`;
  return `Rp ${amount}`;
}

export function RevenueBarChart({
  data,
  isPreview,
}: {
  data: RevenuePoint[];
  isPreview: boolean;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(2);
  const maxAmount = Math.max(...data.map((d) => d.amount), 100_000);
  const yTicks = [1, 0.8, 0.6, 0.4, 0.2, 0].map((ratio) =>
    Math.round(maxAmount * ratio)
  );

  return (
    <div className="bg-white rounded-[26px] p-6 shadow-[0_10px_35px_-18px_rgba(30,41,59,0.12)] flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-lg font-bold text-gray-900">Pendapatan</h2>
          <span className="text-xs text-gray-400">
            {isPreview
              ? "Contoh visual (belum ada transaksi)"
              : "Performa 8 hari terakhir"}
          </span>
        </div>
        <Link
          href="/laporan"
          title="Lihat Laporan Penjualan"
          className="w-10 h-10 rounded-full bg-[#22252A] hover:bg-[#5058FF] text-white flex items-center justify-center transition shrink-0"
        >
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Area Grafik Batang */}
      <div className="mt-6 flex items-end gap-3 h-[215px]">
        {/* Label Sumbu Y */}
        <div className="hidden sm:flex flex-col justify-between h-[185px] pb-1 text-[11px] text-gray-400 shrink-0 w-14 text-right pr-1">
          {yTicks.map((tick, idx) => (
            <span key={idx}>{formatShortRupiah(tick)}</span>
          ))}
        </div>

        {/* Batang Grafik */}
        <div className="flex-1 grid grid-cols-8 gap-2 sm:gap-3 items-end h-full">
          {data.map((item, idx) => {
            const heightPercent = Math.max(
              14,
              Math.round((item.amount / maxAmount) * 100)
            );
            const isHovered = hoveredIndex === idx;

            return (
              <div
                key={item.label}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="flex flex-col items-center justify-end h-full group cursor-pointer"
              >
                <div className="relative w-full flex flex-col items-center justify-end h-[185px]">
                  {/* Tooltip Mengambang */}
                  {isHovered && (
                    <div className="absolute -top-9 z-10 whitespace-nowrap rounded-lg bg-white border border-gray-100 shadow-md px-2.5 py-1 text-[11px] font-semibold text-gray-800">
                      {formatRupiah(item.amount)}
                    </div>
                  )}

                  {/* Bar */}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full max-w-[34px] rounded-t-xl rounded-b-md transition-all duration-300 ${
                      isHovered
                        ? "bg-[#3D45F5] shadow-md shadow-indigo-500/30"
                        : "bg-[#5058FF] opacity-90 group-hover:opacity-100"
                    }`}
                  />
                </div>
                <span className="mt-2.5 text-[10px] font-medium text-gray-400 uppercase tracking-tight">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CategoryDonutChart({
  slices,
  isPreview,
}: {
  slices: CategorySlice[];
  isPreview: boolean;
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercent = 0;

  return (
    <div className="bg-white rounded-[26px] p-6 shadow-[0_10px_35px_-18px_rgba(30,41,59,0.12)] flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 className="text-lg font-bold text-gray-900">
            Sebaran per Kategori
          </h2>
          <span className="text-xs text-gray-400">
            {isPreview ? "Tambahkan kategori untuk data asli" : "Berdasarkan katalog"}
          </span>
        </div>
        <Link
          href="/kategori"
          title="Kelola Kategori"
          className="w-10 h-10 rounded-full bg-[#22252A] hover:bg-[#5058FF] text-white flex items-center justify-center transition shrink-0"
        >
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Donut SVG */}
        <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 160 160"
            className="w-full h-full -rotate-90"
            aria-label="Diagram kategori"
          >
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="transparent"
              stroke="#F1F5F9"
              strokeWidth="26"
            />
            {slices.map((slice) => {
              const strokeDasharray = `${
                (slice.percentage / 100) * circumference
              } ${circumference}`;
              const strokeDashoffset = -(
                (cumulativePercent / 100) *
                circumference
              );
              cumulativePercent += slice.percentage;

              return (
                <circle
                  key={slice.name}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="transparent"
                  stroke={slice.color}
                  strokeWidth="26"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-bold text-gray-900">
              {slices.length}
            </span>
            <span className="text-[10px] text-gray-400 font-medium">
              Kategori
            </span>
          </div>
        </div>

        {/* Legenda Kategori */}
        <ul className="flex-1 w-full space-y-2.5">
          {slices.map((slice) => (
            <li
              key={slice.name}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  style={{ backgroundColor: slice.color }}
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                />
                <span className="text-gray-600 font-medium truncate">
                  {slice.name}
                </span>
              </div>
              <span className="text-gray-400 font-semibold shrink-0">
                {slice.percentage}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}