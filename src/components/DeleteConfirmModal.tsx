"use client";

import { Trash2, X, AlertCircle } from "lucide-react";

interface DeleteConfirmModalProps {
  open: boolean;
  title: string;
  itemName: string;
  description?: string;
  loading?: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmModal({
  open,
  title,
  itemName,
  description = "Tindakan ini tidak dapat dibatalkan dan data akan dihapus secara permanen.",
  loading = false,
  error = "",
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-[26px] shadow-2xl p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{title}</h2>
              <p className="text-xs text-gray-400">
                Konfirmasi penghapusan data
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 flex items-center justify-center transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info Data */}
        <div className="mt-5 rounded-2xl bg-[#F4F5F7] border border-gray-100 px-4 py-3.5">
          <p className="text-xs text-gray-400 mb-1">Data yang akan dihapus:</p>
          <p className="text-sm font-bold text-gray-900 break-words">
            {itemName}
          </p>
        </div>

        <p className="mt-3 text-xs text-gray-500 leading-relaxed">
          {description}
        </p>

        {/* Pesan Error (misal data masih terhubung ke relasi lain) */}
        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-600 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Tombol Aksi */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition cursor-pointer disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-rose-500/25 transition cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{loading ? "Menghapus..." : "Ya, Hapus"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}