import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";

export default async function MainAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen w-full bg-white flex overflow-x-clip">
      <Sidebar
        user={{
          name: session.name,
          email: session.email,
          role: session.role,
        }}
      />
      <main className="flex-1 min-w-0 bg-white p-5 pt-20 sm:p-6 sm:pt-20 lg:p-8">
        {children}
      </main>
    </div>
  );
}