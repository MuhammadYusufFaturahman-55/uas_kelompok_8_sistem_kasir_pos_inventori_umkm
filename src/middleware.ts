import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE_NAME = "pos_session";
const ADMIN_ONLY_ROUTES = ["/dashboard", "/produk", "/kategori", "/stok", "/laporan"];
const AUTH_ROUTES = ["/login", "/register"];

async function getSessionFromRequest(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) return null;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );
    return payload as { userId: number; name: string; email: string; role: "admin" | "kasir" };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await getSessionFromRequest(request);

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  const isAdminRoute = ADMIN_ONLY_ROUTES.some((route) => pathname.startsWith(route));

  // Jika sudah login, cegah balik ke /login atau /register
  if (isAuthRoute) {
    if (session) {
      const target = session.role === "admin" ? "/dashboard" : "/kasir";
      return NextResponse.redirect(new URL(target, request.url));
    }
    return NextResponse.next();
  }

  // Belum login -> wajib ke /login
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Kasir tidak boleh masuk ke halaman khusus Admin
  if (isAdminRoute && session.role !== "admin") {
    return NextResponse.redirect(new URL("/kasir", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/kasir/:path*",
    "/produk/:path*",
    "/kategori/:path*",
    "/stok/:path*",
    "/laporan/:path*",
    "/transaksi/:path*",
  ],
};