"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  Filter,
  Sparkles,
} from "lucide-react";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

export interface ProductItem {
  id: number;
  sku: string;
  name: string;
  categoryId: number;
  categoryName: string;
  price: number;
  stock: number;
  unit: string;
  minStock: number;
}

export interface CategoryOption {
  id: number;
  name: string;
}

type StockFilter = "all" | "safe" | "low" | "empty";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getStockStatus(stock: number, minStock: number) {
  if (stock <= 0) {
    return {
      key: "empty" as const,
      label: "Habis",
      badgeClass: "bg-rose-50 text-rose-600",
    };
  }
  if (stock <= minStock) {
    return {
      key: "low" as const,
      label: "Menipis",
      badgeClass: "bg-amber-50 text-amber-700",
    };
  }
  return {
    key: "safe" as const,
    label: "Aman",
    badgeClass: "bg-emerald-50 text-emerald-700",
  };
}

export default function ProductManager({
  initialProducts,
  categories,
}: {
  initialProducts: ProductItem[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState<ProductItem[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");

  // State Modal Form
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [unit, setUnit] = useState("pcs");
  const [minStock, setMinStock] = useState("5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State Modal Hapus
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Ringkasan Statistik
  const totalProducts = products.length;
  const emptyCount = products.filter((p) => p.stock <= 0).length;
  const lowCount = products.filter(
    (p) => p.stock > 0 && p.stock <= p.minStock
  ).length;
  const safeCount = totalProducts - emptyCount - lowCount;

  // Filter Data Tabel
  const filtered = products.filter((p) => {
    const keyword = search.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(keyword) ||
      p.sku.toLowerCase().includes(keyword) ||
      p.categoryName.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === "all" || p.categoryId === Number(selectedCategory);

    const status = getStockStatus(p.stock, p.minStock).key;
    const matchesStock = stockFilter === "all" || status === stockFilter;

    return matchesSearch && matchesCategory && matchesStock;
  });

  function generateSku() {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setSku(`PRD-${randomNum}`);
  }

  function openAddModal() {
    setEditing(null);
    setSku(`PRD-${Math.floor(1000 + Math.random() * 9000)}`);
    setName("");
    setCategoryId(categories[0] ? String(categories[0].id) : "");
    setPrice("");
    setStock("10");
    setUnit("pcs");
    setMinStock("5");
    setError("");
    setModalOpen(true);
  }

  function openEditModal(item: ProductItem) {
    setEditing(item);
    setSku(item.sku);
    setName(item.name);
    setCategoryId(String(item.categoryId));
    setPrice(String(item.price));
    setStock(String(item.stock));
    setUnit(item.unit);
    setMinStock(String(item.minStock));
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku,
          name,
          categoryId: Number(categoryId),
          price: Number(price),
          stock: Number(stock),
          unit,
          minStock: Number(minStock),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan produk.");
        setLoading(false);
        return;
      }

      const saved: ProductItem = data.product;

      if (editing) {
        setProducts((prev) =>
          prev.map((item) => (item.id === saved.id ? saved : item))
        );
      } else {
        setProducts((prev) => [saved, ...prev]);
      }

      setModalOpen(false);
      setLoading(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  function openDeleteModal(item: ProductItem) {
    setDeleteTarget(item);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setDeleteError(data.error || "Gagal menghapus produk.");
        setDeleteLoading(false);
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      setDeleteLoading(false);
      router.refresh();
    } catch {
      setDeleteError("Tidak dapat terhubung ke server.");
      setDeleteLoading(false);
    }
  }

  return (
    <div className="max-w-[1360px] mx-auto space-y-6">
      {/* Header Judul */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Daftar Produk
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kelola katalog barang, harga jual, satuan, dan batas stok minimum
          UMKM.
        </p>
      </div>

      {/* Peringatan jika belum ada kategori */}
      {categories.length === 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-amber-800 font-medium">
            Belum ada kategori produk. Tambahkan minimal 1 kategori terlebih
            dahulu sebelum menambah produk.
          </p>
          <Link
            href="/kategori"
            className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-xs font-semibold transition"
          >
            Buka Halaman Kategori
          </Link>
        </div>
      )}

      {/* 4 Kartu Ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setStockFilter("all")}
          className={`text-left bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] transition cursor-pointer ${
            stockFilter === "all" ? "ring-2 ring-[#3B82F6]" : ""
          }`}
        >
          <div className="bg-gradient-to-r from-[#38BDF8] to-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white">
            Total Produk
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {totalProducts}
              </span>
              <span className="text-[11px] font-bold bg-blue-50 text-[#2563EB] px-2.5 py-0.5 rounded-full">
                Katalog
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Semua barang terdaftar
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter("empty")}
          className={`text-left bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] transition cursor-pointer ${
            stockFilter === "empty" ? "ring-2 ring-[#F49368]" : ""
          }`}
        >
          <div className="bg-[#F49368] px-5 py-2.5 text-xs font-semibold text-white">
            Stok Habis
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {emptyCount}
              </span>
              <span className="text-[11px] font-bold bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded-full">
                Restock
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Stok 0, tidak bisa dijual
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter("low")}
          className={`text-left bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] transition cursor-pointer ${
            stockFilter === "low" ? "ring-2 ring-[#FACC15]" : ""
          }`}
        >
          <div className="bg-[#FFE184] px-5 py-2.5 text-xs font-semibold text-slate-800">
            Stok Menipis
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {lowCount}
              </span>
              <span className="text-[11px] font-bold bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full">
                Peringatan
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Di bawah batas minimum
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStockFilter("safe")}
          className={`text-left bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] transition cursor-pointer ${
            stockFilter === "safe" ? "ring-2 ring-[#6EE7A8]" : ""
          }`}
        >
          <div className="bg-[#6EE7A8] px-5 py-2.5 text-xs font-semibold text-slate-900">
            Stok Aman
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {safeCount}
              </span>
              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                Siap jual
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Stok di atas batas minimum
            </p>
          </div>
        </button>
      </section>

      {/* Toolbar Pencarian, Filter Kategori & Tombol Tambah */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama produk atau SKU..."
              className="w-full rounded-full bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
            />
          </div>

          <div className="relative">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-full bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-9 pr-8 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {(selectedCategory !== "all" || stockFilter !== "all" || search) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
                setStockFilter("all");
              }}
              className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={openAddModal}
          disabled={categories.length === 0}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] hover:brightness-105 disabled:opacity-50 text-white px-5 py-2.5 text-sm font-bold shadow-md shadow-blue-500/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Produk</span>
        </button>
      </section>

      {/* Tabel Produk */}
      <section className="bg-white rounded-[26px] border border-blue-100/80 shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EEF4FF] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">SKU</th>
                <th className="py-4 px-6">Nama Produk</th>
                <th className="py-4 px-6">Kategori</th>
                <th className="py-4 px-6">Harga Jual</th>
                <th className="py-4 px-6">Stok</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 px-6 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Package className="w-8 h-8 text-blue-200" />
                      <p className="font-semibold text-slate-600">
                        {products.length === 0
                          ? "Belum ada produk"
                          : "Tidak ada produk yang cocok dengan filter"}
                      </p>
                      <p className="text-xs">
                        {products.length === 0
                          ? 'Klik tombol "Tambah Produk" untuk mengisi katalog barang pertama.'
                          : "Coba ubah kata kunci pencarian atau reset filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const status = getStockStatus(item.stock, item.minStock);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F5F8FE] transition-colors"
                    >
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500 whitespace-nowrap">
                        {item.sku}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="text-[11px] text-slate-400">
                          Min. stok: {item.minStock} {item.unit}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center rounded-full bg-blue-50 text-[#2563EB] px-3 py-1 text-xs font-bold">
                          {item.categoryName}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-800 whitespace-nowrap">
                        {formatRupiah(item.price)}
                      </td>
                      <td className="py-4 px-6 text-slate-700 font-semibold whitespace-nowrap">
                        {item.stock}{" "}
                        <span className="text-xs font-normal text-slate-400">
                          {item.unit}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${status.badgeClass}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white px-3 py-1.5 text-xs font-bold transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-600 hover:text-white px-3 py-1.5 text-xs font-bold transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-[28px] shadow-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editing ? "Edit Produk" : "Tambah Produk Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-600 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Baris 1: SKU & Kategori */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Kode SKU / Barcode
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="PRD-1001"
                      value={sku}
                      onChange={(e) => setSku(e.target.value.toUpperCase())}
                      className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-3.5 pr-9 py-2.5 text-sm font-mono text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                    />
                    <button
                      type="button"
                      onClick={generateSku}
                      title="Buat kode SKU otomatis"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#2563EB] cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Kategori
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                  >
                    <option value="" disabled>
                      Pilih kategori
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Baris 2: Nama Produk */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kopi Susu Gula Aren 250ml"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                />
              </div>

              {/* Baris 3: Harga & Satuan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={100}
                    placeholder="15000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Satuan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="pcs / botol / pack / kg"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>
              </div>

              {/* Baris 4: Stok & Batas Stok Minimum */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Stok Saat Ini
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    Batas Stok Minimum
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] hover:brightness-105 disabled:opacity-60 text-white px-6 py-2.5 text-sm font-bold shadow-md shadow-blue-500/25 transition cursor-pointer"
                >
                  {loading
                    ? "Menyimpan..."
                    : editing
                      ? "Simpan Perubahan"
                      : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Produk?"
        itemName={
          deleteTarget ? `${deleteTarget.name} (${deleteTarget.sku})` : ""
        }
        loading={deleteLoading}
        error={deleteError}
        onClose={() => {
          if (!deleteLoading) {
            setDeleteTarget(null);
            setDeleteError("");
          }
        }}
        onConfirm={confirmDelete}
      />
    </div>
  );
}