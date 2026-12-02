import { getSuppliers } from "@/lib/server/suppliers";
import { getAllProducts } from "@/lib/server/adminProducts";
import { getAllCategories } from "@/lib/server/adminCategories";
import { getProductCosts } from "@/lib/server/productCosts";
import { getProductSuppliers } from "@/lib/server/productSuppliers";
import { BulkStockOrder } from "@/components/admin/BulkStockOrder";
import { Button } from "@/components/ui/Button";

export default async function BulkPurchaseOrderPage() {
  const [suppliers, products, categories, assignments, costs] = await Promise.all([
    getSuppliers(),
    getAllProducts(),
    getAllCategories(),
    getProductSuppliers(),
    getProductCosts(),
  ]);

  if (suppliers.length === 0) {
    return (
      <div className="flex max-w-lg flex-col gap-4 rounded-[var(--radius-card)] border border-dashed border-sand-300 p-8 text-center">
        <p className="text-sm text-charcoal-600">כדי ליצור הזמנות רכש צריך קודם להוסיף לפחות ספק אחד.</p>
        <Button href="/admin/suppliers" className="mx-auto">הוספת ספק</Button>
      </div>
    );
  }

  const categoryName = new Map(categories.map((c) => [c.id, c.nameHe]));
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900">רכש מרוכז למלאי החנות</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          בחרו מוצרים וכמויות — כל מוצר מופנה אוטומטית לספק שלו, ובלחיצה אחת נשלחת לכל ספק הזמנה משלו במייל.
        </p>
      </div>
      <BulkStockOrder
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name, email: s.email }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.nameHe,
          category: categoryName.get(p.categoryId) ?? "",
          supplierId: assignments[p.id] ?? "",
          cost: costs[p.id] ?? 0,
        }))}
      />
    </div>
  );
}
