"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Store, Mail, Lock, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login gagal. Periksa kembali akun Anda.");
        setLoading(false);
        return;
      }

      if (data.user.role === "admin") {
        router.push("/dashboard");
      } else {
        router.push("/kasir");
      }
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-[#D9ECFF] via-[#EAF4FF] to-[#CFE6FF] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Cahaya biru lembut di latar belakang */}
      <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#38BDF8]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 w-96 h-96 rounded-full bg-[#2563EB]/20 blur-3xl" />

      {/* Kartu Login Tunggal */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-[32px] shadow-[0_24px_70px_-24px_rgba(37,99,235,0.32)] p-7 sm:p-9">
        {/* Logo Brand */}
        <div className="flex items-center justify-center gap-2.5 mb-7">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#2563EB] text-[#FDE047] flex items-center justify-center shadow-md shadow-blue-500/25">
            <Store className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-[#2563EB]">
            Kasir<span className="font-semibold text-[#38BDF8]">UMKM</span>
          </span>
        </div>

        {/* Tab Atas */}
        <div className="flex items-center justify-center gap-8 mb-7 border-b border-slate-100">
          <span className="relative pb-2.5 text-sm font-bold text-[#2563EB]">
            Masuk
            <span className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-[#2563EB]" />
          </span>
          <Link
            href="/register"
            className="pb-2.5 text-sm font-semibold text-slate-400 hover:text-[#2563EB] transition"
          >
            Daftar Akun
          </Link>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Selamat Datang
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Masuk ke akun untuk mengelola kasir &amp; stok
          </p>
        </div>

        {/* Pesan Error */}
        {error && (
          <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-bold text-slate-600 mb-1.5"
            >
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="email"
                type="email"
                required
                placeholder="nama@umkm.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-11 pr-4 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-bold text-slate-600 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl bg-[#F3F6FB] border border-transparent focus:border-[#3B82F6] focus:bg-white pl-11 pr-12 py-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#3B82F6]/15 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Tampilkan atau sembunyikan password"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#2563EB] transition cursor-pointer"
              >
                {showPassword ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#2563EB] to-[#1D4ED8] hover:brightness-105 disabled:opacity-60 text-white font-bold py-3.5 text-sm shadow-lg shadow-blue-500/30 transition cursor-pointer"
          >
            <span>{loading ? "Memproses..." : "Masuk ke Aplikasi"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-bold text-[#2563EB] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </main>
  );
}