import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ManualOrderForm } from "@/components/admin/ManualOrderForm";
import { getAllProducts } from "@/lib/server/adminProducts";

export const dynamic = "force-dynamic";

export default async function NewManualOrderPage() {
  const products = (await getAllProducts()).filter((p) => p.active).map((p) => ({ id: p.id, name: p.nameHe, price: p.price }));
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Breadcrumbs items={[{ label: "הזמנות", href: "/admin/orders" }, { label: "הזמנה ידנית" }]} />
      <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הזמנה ידנית</h1>
      <ManualOrderForm products={products} />
    </div>
  );
}
