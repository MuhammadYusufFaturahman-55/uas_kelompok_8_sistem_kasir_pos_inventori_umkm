import { prisma } from "@/lib/prisma";
import CategoryManager from "@/components/CategoryManager";

export default async function KategoriPage() {
  const categories = await prisma.categories.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: { id: "asc" },
  });

  const formatted = categories.map((c) => ({
    id: c.id,
    name: c.name,
    productCount: c._count.products,
  }));

  return <CategoryManager initialCategories={formatted} />;
}