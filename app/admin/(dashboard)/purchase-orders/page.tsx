import Link from "next/link";
import { Plus, ClipboardList, Layers, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { getPurchaseOrders } from "@/lib/server/purchaseOrders";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";
import { formatPrice } from "@/lib/utils";
import type { PurchaseOrderStatus } from "@/lib/types";

const STATUS_LABEL: Record<PurchaseOrderStatus, string> = {
  draft: "טיוטה",
  sent: "נשלחה לספק",
  confirmed: "אושרה ע\"י הספק",
  shipped: "נשלחה אליך",
};
const STATUS_TONE: Record<PurchaseOrderStatus, "muted" | "info" | "warning" | "success"> = {
  draft: "muted",
  sent: "info",
  confirmed: "warning",
  shipped: "success",
};

export default async function AdminPurchaseOrdersPage() {
  const purchaseOrders = await getPurchaseOrders();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הזמנות רכש</h1>
          <p className="mt-1 text-sm text-charcoal-500">יצירה ומעקב אחר הזמנות רכש מול ספקים.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button href="/admin/purchase-orders/bulk" variant="secondary">
            <Layers size={17} />
            רכש מרוכז למלאי
          </Button>
          <Button href="/admin/purchase-orders/new">
            <Plus size={17} />
            הזמנת רכש חדשה
          </Button>
        </div>
      </div>

      <ListSearch placeholder="חיפוש הזמנת רכש — מספר, ספק, מוצר, לקוח, טלפון, כתובת…" />

      {purchaseOrders.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-sand-300 p-8 text-center text-sm text-charcoal-500">
          <ClipboardList size={24} className="mx-auto mb-2 text-charcoal-300" />
          עדיין אין הזמנות רכש.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
          {purchaseOrders.map((po) => {
            const total = po.items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);
            const productLabel = po.items.length === 1 ? po.items[0].productName : `${po.items.length} מוצרים`;
            return (
              <div
                key={po.id}
                data-search={searchText(po.poNumber, po.supplierName, po.supplierEmail, po.supplierWhatsapp, po.customerName, po.customerPhone, po.deliveryAddress, po.notes, STATUS_LABEL[po.status], po.items.map((i) => i.productName).join(" "), new Date(po.createdAt).toLocaleDateString("he-IL"), total)}
                className="relative flex flex-wrap items-center gap-3 border-b border-sand-200 p-4 last:border-none hover:bg-sand-50"
              >
                <Link href={`/admin/purchase-orders/${po.id}`} className="absolute inset-0" aria-label={po.poNumber} />
                <span dir="ltr" className="pointer-events-none w-24 shrink-0 text-sm font-semibold text-charcoal-900">{po.poNumber}</span>
                <div className="pointer-events-none min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal-900">{productLabel}</p>
                  <p className="text-xs text-charcoal-500">ספק: {po.supplierName}</p>
                </div>
                <span className="pointer-events-none w-24 shrink-0 text-sm text-charcoal-600">{formatPrice(total)}</span>
                <div className="pointer-events-none">
                  <Badge tone={STATUS_TONE[po.status]}>{STATUS_LABEL[po.status]}</Badge>
                </div>
                <Link href={`/admin/purchase-orders/${po.id}/edit`} aria-label={`עריכת ${po.poNumber}`} title="עריכה" className="relative z-10 shrink-0 rounded-full p-1.5 text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-900">
                  <Pencil size={15} />
                </Link>
                <DeleteEntityButton
                  endpoint={`/api/admin/purchase-orders/${po.id}`}
                  confirmMessage={`למחוק את הזמנת רכש ${po.poNumber}?`}
                  label="מחיקת הזמנת רכש"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
