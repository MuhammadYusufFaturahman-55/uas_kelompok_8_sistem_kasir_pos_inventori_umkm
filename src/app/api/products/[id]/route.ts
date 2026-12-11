import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat mengubah produk." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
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

    const duplicateSku = await prisma.products.findFirst({
      where: {
        sku,
        NOT: { id: productId },
      },
    });

    if (duplicateSku) {
      return NextResponse.json(
        { error: `SKU "${sku}" sudah digunakan oleh produk lain.` },
        { status: 409 }
      );
    }

    const updated = await prisma.products.update({
      where: { id: productId },
      data: {
        sku,
        name,
        category_id: categoryId,
        price,
        stock,
        unit,
        min_stock: minStock,
        updated_at: new Date(),
      },
      include: {
        categories: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json({
      product: {
        id: updated.id,
        sku: updated.sku,
        name: updated.name,
        categoryId: updated.category_id,
        categoryName: updated.categories.name,
        price: Number(updated.price),
        stock: updated.stock,
        unit: updated.unit,
        minStock: updated.min_stock,
      },
    });
  } catch (error) {
    console.error("PUT product error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui produk." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat menghapus produk." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const productId = Number(id);
    if (!Number.isInteger(productId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const product = await prisma.products.findUnique({
      where: { id: productId },
      include: {
        _count: {
          select: {
            transaction_items: true,
            stock_logs: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      product._count.transaction_items > 0 ||
      product._count.stock_logs > 0
    ) {
      return NextResponse.json(
        {
          error: `Produk "${product.name}" tidak bisa dihapus karena sudah memiliki riwayat transaksi atau log stok.`,
        },
        { status: 400 }
      );
    }

    await prisma.products.delete({
      where: { id: productId },
    });

    return NextResponse.json({ message: "Produk berhasil dihapus." });
  } catch (error) {
    console.error("DELETE product error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus produk." },
      { status: 500 }
    );
  }
}