"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Pencil, Trash2, X, Tags } from "lucide-react";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

export interface CategoryItem {
  id: number;
  name: string;
  productCount: number;
}

export default function CategoryManager({
  initialCategories,
}: {
  initialCategories: CategoryItem[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // State Modal Hapus
  const [deleteTarget, setDeleteTarget] = useState<CategoryItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalCategories = categories.length;
  const activeCategories = categories.filter((c) => c.productCount > 0).length;
  const emptyCategories = totalCategories - activeCategories;
  const totalProducts = categories.reduce((sum, c) => sum + c.productCount, 0);

  function openAddModal() {
    setEditing(null);
    setName("");
    setError("");
    setModalOpen(true);
  }

  function openEditModal(item: CategoryItem) {
    setEditing(item);
    setName(item.name);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = editing
        ? `/api/categories/${editing.id}`
        : "/api/categories";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gagal menyimpan kategori.");
        setLoading(false);
        return;
      }

      const saved: CategoryItem = {
        id: data.category.id,
        name: data.category.name,
        productCount: data.category._count?.products ?? 0,
      };

      if (editing) {
        setCategories((prev) =>
          prev
            .map((item) => (item.id === saved.id ? saved : item))
            .sort((a, b) => a.id - b.id)
        );
      } else {
        setCategories((prev) =>
          [...prev, saved].sort((a, b) => a.id - b.id)
        );
      }

      setModalOpen(false);
      setLoading(false);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  function openDeleteModal(item: CategoryItem) {
    setDeleteTarget(item);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/categories/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        setDeleteError(data.error || "Gagal menghapus kategori.");
        setDeleteLoading(false);
        return;
      }

      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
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
          Daftar Kategori
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Kelompokkan produk UMKM agar mudah dicari saat transaksi di kasir.
        </p>
      </div>

      {/* 4 Kartu Ringkasan */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)]">
          <div className="bg-gradient-to-r from-[#38BDF8] to-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white">
            Total Kategori
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {totalCategories}
              </span>
              <span className="text-[11px] font-bold bg-blue-50 text-[#2563EB] px-2.5 py-0.5 rounded-full">
                Terdaftar
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Semua grup katalog aktif
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)]">
          <div className="bg-[#F49368] px-5 py-2.5 text-xs font-semibold text-white">
            Kategori Terisi
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {activeCategories}
              </span>
              <span className="text-[11px] font-bold bg-[#9EF5C8] text-[#065F46] px-2.5 py-0.5 rounded-full">
                Aktif
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Sudah memiliki minimal 1 produk
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)]">
          <div className="bg-[#FFE184] px-5 py-2.5 text-xs font-semibold text-slate-800">
            Kategori Kosong
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {emptyCategories}
              </span>
              <span className="text-[11px] font-bold bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full">
                Belum terisi
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Belum terhubung ke produk
            </p>
          </div>
        </div>

        <div className="bg-white rounded-[22px] border border-blue-100/80 overflow-hidden shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)]">
          <div className="bg-[#6EE7A8] px-5 py-2.5 text-xs font-semibold text-slate-900">
            Total Produk
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-slate-900">
                {totalProducts}
              </span>
              <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                Katalog
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              Akumulasi seluruh kategori
            </p>
          </div>
        </div>
      </section>

      {/* Toolbar Pencarian & Tombol Tambah */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kategori..."
              className="w-full rounded-full bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-10 pr-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
            />
          </div>
          <span className="hidden sm:inline text-xs font-medium text-slate-400">
            {filtered.length} kategori ditampilkan
          </span>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] hover:brightness-105 text-white px-5 py-2.5 text-sm font-bold shadow-md shadow-blue-500/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori</span>
        </button>
      </section>

      {/* Tabel Kategori */}
      <section className="bg-white rounded-[26px] border border-blue-100/80 shadow-[0_14px_38px_-18px_rgba(37,99,235,0.18)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#EEF4FF] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6 w-20">ID</th>
                <th className="py-4 px-6">Nama Kategori</th>
                <th className="py-4 px-6">Jumlah Produk</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 px-6 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Tags className="w-8 h-8 text-blue-200" />
                      <p className="font-semibold text-slate-600">
                        {search
                          ? "Kategori tidak ditemukan"
                          : "Belum ada kategori"}
                      </p>
                      <p className="text-xs">
                        Klik tombol &ldquo;Tambah Kategori&rdquo; untuk membuat
                        kategori pertama (misalnya: Minuman, Makanan, Sembako).
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F5F8FE] transition-colors"
                  >
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500">
                      #{String(item.id).padStart(3, "0")}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-800">
                      {item.name}
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">
                      {item.productCount} produk
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                          item.productCount > 0
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.productCount > 0 ? "Digunakan" : "Kosong"}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Tambah / Edit Kategori */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-[28px] shadow-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editing ? "Edit Kategori" : "Tambah Kategori Baru"}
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
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Contoh: Minuman, Makanan Ringan, Sembako"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
                />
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
                      : "Simpan Kategori"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Kategori?"
        itemName={deleteTarget ? deleteTarget.name : ""}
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