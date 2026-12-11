import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const products = await prisma.products.findMany({
      include: {
        categories: {
          select: { id: true, name: true },
        },
      },
      orderBy: { created_at: "desc" },
    });

    const formatted = products.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      categoryId: p.category_id,
      categoryName: p.categories.name,
      price: Number(p.price),
      stock: p.stock,
      unit: p.unit,
      minStock: p.min_stock,
    }));

    return NextResponse.json({ products: formatted });
  } catch (error) {
    console.error("GET products error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data produk." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat menambah produk." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const sku = String(body.sku || "").trim().toUpperCase();
    const name = String(body.name || "").trim();
    const categoryId = Number(body.categoryId);
    const price = Number(body.price);
    const stock = Number(body.stock ?? 0);
    const unit = String(body.unit || "pcs").trim() || "pcs";
    const minStock = Number(body.minStock ?? 5);

    if (!sku || !name) {
      return NextResponse.json(
        { error: "SKU dan nama produk wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json(
        { error: "Kategori produk wajib dipilih." },
        { status: 400 }
      );
    }

    if (Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: "Harga produk harus berupa angka valid (minimal 0)." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stok harus berupa bilangan bulat minimal 0." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(minStock) || minStock < 0) {
      return NextResponse.json(
        { error: "Stok minimum harus berupa bilangan bulat minimal 0." },
        { status: 400 }
      );
    }

    const [existingSku, categoryExists] = await Promise.all([
      prisma.products.findUnique({ where: { sku } }),
      prisma.categories.findUnique({ where: { id: categoryId } }),
    ]);

    if (existingSku) {
      return NextResponse.json(
        { error: `SKU "${sku}" sudah digunakan oleh produk lain.` },
        { status: 409 }
      );
    }

    if (!categoryExists) {
      return NextResponse.json(
        { error: "Kategori yang dipilih tidak ditemukan." },
        { status: 404 }
      );
    }

    const created = await prisma.products.create({
      data: {
        sku,
        name,
        category_id: categoryId,
        price,
        stock,
        unit,
        min_stock: minStock,
      },
      include: {
        categories: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(
      {
        product: {
          id: created.id,
          sku: created.sku,
          name: created.name,
          categoryId: created.category_id,
          categoryName: created.categories.name,
          price: Number(created.price),
          stock: created.stock,
          unit: created.unit,
          minStock: created.min_stock,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST products error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan produk." },
      { status: 500 }
    );
  }
}