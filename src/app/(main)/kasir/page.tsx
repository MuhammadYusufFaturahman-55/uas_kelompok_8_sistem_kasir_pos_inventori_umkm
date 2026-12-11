import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function KasirPage() {
  const session = await getSession();

  return (
    <main className="min-h-screen bg-[#ECEEF4] p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl p-6 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Halaman Kasir (POS)
          </span>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            Halo, {session?.name}
          </h1>
          <p className="text-sm text-gray-500">
            Email: {session?.email} • Role: <strong>{session?.role}</strong>
          </p>
        </div>
        <LogoutButton />
      </div>
    </main>
  );
}