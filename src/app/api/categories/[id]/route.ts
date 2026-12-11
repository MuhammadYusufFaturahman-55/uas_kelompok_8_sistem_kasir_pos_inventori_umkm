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
        { error: "Hanya admin yang dapat mengubah kategori." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.categories.findFirst({
      where: {
        name,
        NOT: { id: categoryId },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: "Nama kategori sudah digunakan." },
        { status: 409 }
      );
    }

    const category = await prisma.categories.update({
      where: { id: categoryId },
      data: { name },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return NextResponse.json({ category });
  } catch (error) {
    console.error("PUT category error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui kategori." },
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
        { error: "Hanya admin yang dapat menghapus kategori." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId)) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    const category = await prisma.categories.findUnique({
      where: { id: categoryId },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan." },
        { status: 404 }
      );
    }

    if (category._count.products > 0) {
      return NextResponse.json(
        {
          error: `Kategori "${category.name}" masih digunakan oleh ${category._count.products} produk.`,
        },
        { status: 400 }
      );
    }

    await prisma.categories.delete({
      where: { id: categoryId },
    });

    return NextResponse.json({ message: "Kategori berhasil dihapus." });
  } catch (error) {
    console.error("DELETE category error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus kategori." },
      { status: 500 }
    );
  }
}