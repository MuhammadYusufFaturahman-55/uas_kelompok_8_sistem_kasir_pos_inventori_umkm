import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BlueDashboardView from "@/components/BlueDashboardView";

export default async function DashboardPage() {
  const session = await getSession();

  const [products, categories, totalTransactions, totalUsers] =
    await Promise.all([
      prisma.products.findMany({
        select: {
          id: true,
          sku: true,
          name: true,
          price: true,
          stock: true,
          min_stock: true,
          unit: true,
        },
        orderBy: { stock: "asc" },
      }),
      prisma.categories.findMany({
        include: {
          _count: {
            select: { products: true },
          },
        },
        orderBy: { id: "asc" },
        take: 5,
      }),
      prisma.transactions.count(),
      prisma.users.count(),
    ]);

  const totalProducts = products.length;
  const emptyStockCount = products.filter((p) => p.stock <= 0).length;
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= p.min_stock
  ).length;
  const safeStockCount = totalProducts - emptyStockCount - lowStockCount;

  const totalAssetValue = products.reduce(
    (sum, p) => sum + Number(p.price) * p.stock,
    0
  );

  const lowStockProducts = products
    .filter((p) => p.stock <= p.min_stock)
    .slice(0, 4)
    .map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      stock: p.stock,
      minStock: p.min_stock,
      unit: p.unit,
    }));

  const categorySummaries = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    productCount: cat._count.products,
  }));

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
  }).format(new Date());

  const isRevenuePreview = totalTransactions === 0;
  const totalRevenue = isRevenuePreview ? 0 : 0;

  return (
    <BlueDashboardView
      userName={session?.name || "Admin"}
      totalRevenue={totalRevenue}
      totalTransactions={totalTransactions}
      totalProducts={totalProducts}
      safeStockCount={safeStockCount}
      lowStockCount={lowStockCount}
      emptyStockCount={emptyStockCount}
      totalAssetValue={totalAssetValue}
      totalUsers={totalUsers}
      isRevenuePreview={isRevenuePreview}
      lowStockProducts={lowStockProducts}
      categories={categorySummaries}
      monthLabel={monthLabel}
    />
  );
}