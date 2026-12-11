import { prisma } from "@/lib/prisma";
import ProductManager from "@/components/ProductManager";

export default async function ProdukPage() {
  const [products, categories] = await Promise.all([
    prisma.products.findMany({
      include: {
        categories: {
          select: { id: true, name: true },
        },
      },
      orderBy: { created_at: "desc" },
    }),
    prisma.categories.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const formattedProducts = products.map((p) => ({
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

  return (
    <ProductManager
      initialProducts={formattedProducts}
      categories={categories}
    />
  );
}