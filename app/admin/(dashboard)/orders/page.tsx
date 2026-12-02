import Link from "next/link";
import { ShoppingBag, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { getOrders } from "@/lib/server/orders";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";
import { getAllProducts } from "@/lib/server/adminProducts";
import { formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "חדשה",
  processing: "בטיפול",
  fulfilled: "טופלה",
};
const STATUS_TONE: Record<OrderStatus, "info" | "warning" | "success"> = {
  new: "info",
  processing: "warning",
  fulfilled: "success",
};

export default async function AdminOrdersPage() {
  const [orders, products] = await Promise.all([getOrders(), getAllProducts()]);
  const productNames = new Map(products.map((p) => [p.id, p.nameHe]));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הזמנות</h1>
          <p className="mt-1 text-sm text-charcoal-500">הזמנות שביצעו לקוחות באתר. מכל הזמנה אפשר ליצור הזמנת רכש מהספק בלחיצה.</p>
        </div>
        <Button href="/admin/orders/new">
          <Plus size={17} />
          הזמנה ידנית
        </Button>
      </div>

      <ListSearch placeholder="חיפוש הזמנה — מספר הזמנה, שם, טלפון, מייל, כתובת, מוצר…" />

      {orders.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-sand-300 p-8 text-center text-sm text-charcoal-500">
          <ShoppingBag size={24} className="mx-auto mb-2 text-charcoal-300" />
          עדיין אין הזמנות מלקוחות.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
          {orders.map((o) => (
            <div
              key={o.id}
              data-search={searchText(o.orderNumber, o.customer.name, o.customer.phone, o.customer.email, o.customer.address, o.customer.city, o.notes, STATUS_LABEL[o.status], o.lines.map((l) => l.customName ?? productNames.get(l.productId)).join(" "), new Date(o.createdAt).toLocaleDateString("he-IL"), o.subtotal)}
              className="relative flex flex-col gap-2 border-b border-sand-200 p-4 last:border-none hover:bg-sand-50 sm:flex-row sm:items-center sm:gap-4"
            >
              <Link href={`/admin/orders/${o.id}`} className="absolute inset-0" aria-label={o.orderNumber} />
              <span dir="ltr" className="pointer-events-none text-sm font-semibold text-charcoal-900 sm:w-28 sm:shrink-0">{o.orderNumber}</span>
              <div className="pointer-events-none min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-charcoal-900">{o.customer.name}</p>
                <p className="text-xs text-charcoal-500">{o.lines.length} פריטים · {new Date(o.createdAt).toLocaleDateString("he-IL")}</p>
              </div>
              <span className="pointer-events-none text-sm font-semibold text-charcoal-900 sm:w-24 sm:shrink-0">{formatPrice(o.subtotal)}</span>
              <div className="pointer-events-none">
                <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
              </div>
              <DeleteEntityButton
                endpoint={`/api/admin/orders/${o.id}`}
                confirmMessage={`למחוק את הזמנה ${o.orderNumber}?`}
                label="מחיקת הזמנה"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
