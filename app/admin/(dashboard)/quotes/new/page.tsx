import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { getAllProducts } from "@/lib/server/adminProducts";

export default async function NewQuotePage() {
  const productNames = (await getAllProducts()).map((p) => p.nameHe);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Breadcrumbs items={[{ label: "הצעות מחיר", href: "/admin/quotes" }, { label: "הצעה חדשה" }]} />
      <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הצעת מחיר חדשה</h1>
      <QuoteForm productNames={productNames} />
    </div>
  );
}
