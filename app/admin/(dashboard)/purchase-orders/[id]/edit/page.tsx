import { notFound } from "next/navigation";
import { getPurchaseOrderById } from "@/lib/server/purchaseOrders";
import { getSuppliers } from "@/lib/server/suppliers";
import { PurchaseOrderForm } from "@/components/admin/PurchaseOrderForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const dynamic = "force-dynamic";

export default async function EditPurchaseOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [po, suppliers] = await Promise.all([getPurchaseOrderById(id), getSuppliers()]);
  if (!po) notFound();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Breadcrumbs items={[{ label: "הזמנות רכש", href: "/admin/purchase-orders" }, { label: po.poNumber, href: `/admin/purchase-orders/${po.id}` }, { label: "עריכה" }]} />
      <h1 className="font-heading text-2xl font-semibold text-charcoal-900">עריכת הזמנת רכש {po.poNumber}</h1>
      {po.status !== "draft" && (
        <p className="rounded-[var(--radius-control)] border border-sand-300 bg-sand-50 p-3 text-sm text-charcoal-700">
          ההזמנה כבר נשלחה לספק — אחרי השמירה כדאי לשלוח לו אותה שוב.
          {po.status === "confirmed" && " אישור הספק יבוטל והסטטוס יחזור לטיוטה."}
        </p>
      )}
      <PurchaseOrderForm suppliers={suppliers} po={po} />
    </div>
  );
}
