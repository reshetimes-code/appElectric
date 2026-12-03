import { notFound } from "next/navigation";
import { getPurchaseOrderById } from "@/lib/server/purchaseOrders";
import { getSuppliers } from "@/lib/server/suppliers";
import { PurchaseOrderActions } from "@/components/admin/PurchaseOrderActions";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Pencil } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default async function PurchaseOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [po, suppliers] = await Promise.all([getPurchaseOrderById(id), getSuppliers()]);
  if (!po) notFound();
  const total = po.items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Breadcrumbs items={[{ label: "הזמנות רכש", href: "/admin/purchase-orders" }, { label: po.poNumber }]} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 dir="ltr" className="text-end font-heading text-2xl font-semibold text-charcoal-900">{po.poNumber}</h1>
          <p className="mt-1 text-sm text-charcoal-500">נוצרה ב-{new Date(po.createdAt).toLocaleDateString("he-IL")}</p>
        </div>
        <Button href={`/admin/purchase-orders/${po.id}/edit`} variant="secondary">
          <Pencil size={16} />
          עריכת הזמנת הרכש
        </Button>
      </div>

      <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-charcoal-400">ספק</dt>
            <dd className="text-sm font-medium text-charcoal-900">{po.supplierName}</dd>
          </div>
          <div>
            <dt className="text-xs text-charcoal-400">פרטי קשר</dt>
            <dd dir="ltr" className="text-end text-sm text-charcoal-900">{po.supplierEmail}</dd>
            <dd dir="ltr" className="text-end text-sm text-charcoal-900">{po.supplierWhatsapp}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="mb-2 text-xs text-charcoal-400">מוצרים</dt>
            <dd>
              <div className="overflow-x-auto rounded-[var(--radius-control)] border border-sand-200">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-sand-200 bg-sand-50 text-xs text-charcoal-500">
                      <th className="p-3 text-start font-medium">מוצר</th>
                      <th className="p-3 text-start font-medium">כמות</th>
                      <th className="p-3 text-start font-medium">מחיר ליחידה</th>
                      <th className="p-3 text-start font-medium">סה&quot;כ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {po.items.map((item, i) => (
                      <tr key={i} className="border-b border-sand-200 last:border-none">
                        <td className="p-3 font-medium text-charcoal-900">{item.productName}</td>
                        <td className="p-3 text-charcoal-700">{item.quantity}</td>
                        <td className="p-3 text-charcoal-700">{formatPrice(item.costPrice)}</td>
                        <td className="p-3 text-charcoal-700">{formatPrice(item.costPrice * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-sand-50 font-semibold text-charcoal-900">
                      <td colSpan={3} className="p-3">סה&quot;כ להזמנה</td>
                      <td className="p-3">{formatPrice(total)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs text-charcoal-400">כתובת להספקה</dt>
            <dd className="text-sm text-charcoal-900">{po.deliveryAddress}</dd>
          </div>
          {(po.customerName || po.customerPhone) && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-charcoal-400">לקוח לתיאום הספקה</dt>
              <dd className="text-sm text-charcoal-900">{[po.customerName, po.customerPhone].filter(Boolean).join(" — ")}</dd>
            </div>
          )}
          {po.confirmedAt && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-charcoal-400">אישור הספק</dt>
              <dd className="text-sm text-green-700">הספק אישר קבלה ב-{new Date(po.confirmedAt).toLocaleString("he-IL")}</dd>
            </div>
          )}
          {po.notes && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-charcoal-400">הערות</dt>
              <dd className="text-sm text-charcoal-900">{po.notes}</dd>
            </div>
          )}
        </dl>
      </div>

      <PurchaseOrderActions po={po} suppliers={suppliers} />
    </div>
  );
}
