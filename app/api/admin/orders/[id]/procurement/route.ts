import { NextResponse } from "next/server";
import { publicOrigin } from "@/lib/server/siteUrl";
import { getOrderById, markOrderProcurement } from "@/lib/server/orders";
import { getAllProducts } from "@/lib/server/adminProducts";
import { getProductCosts } from "@/lib/server/productCosts";
import { getProductSuppliers } from "@/lib/server/productSuppliers";
import { getSuppliers } from "@/lib/server/suppliers";
import { createAndSendPurchaseOrders } from "@/lib/server/procurement";
import type { PurchaseOrderItem } from "@/lib/types";

// Procurement automation: groups the order's products by their supplier, creates one purchase order per
// supplier and emails each supplier its own order. Products without a supplier block the send.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) return NextResponse.json({ error: "הזמנה לא נמצאה" }, { status: 404 });
  if (order.procurementSentAt) return NextResponse.json({ error: "הזמנות הרכש להזמנה זו כבר נשלחו" }, { status: 409 });

  const [products, costs, assignments, suppliers] = await Promise.all([
    getAllProducts(),
    getProductCosts(),
    getProductSuppliers(),
    getSuppliers(),
  ]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));

  const groups = new Map<string, PurchaseOrderItem[]>();
  const unassigned: string[] = [];
  for (const line of order.lines) {
    const name = line.customName ?? productMap.get(line.productId)?.nameHe ?? "מוצר לא ידוע";
    const supplierId = assignments[line.productId];
    if (!supplierId || !supplierMap.has(supplierId)) {
      unassigned.push(name);
      continue;
    }
    const items = groups.get(supplierId) ?? [];
    items.push({ productName: name, costPrice: costs[line.productId] ?? 0, quantity: line.quantity });
    groups.set(supplierId, items);
  }
  if (unassigned.length) {
    return NextResponse.json({ error: `יש לשייך ספק לכל המוצרים לפני השליחה: ${unassigned.join(", ")}` }, { status: 400 });
  }
  if (groups.size === 0) return NextResponse.json({ error: "אין מוצרים לשליחה" }, { status: 400 });

  const results = await createAndSendPurchaseOrders({
    groups,
    suppliers: supplierMap,
    deliveryAddress: `${order.customer.address}, ${order.customer.city}`,
    customer: { name: order.customer.name, phone: order.customer.phone },
    origin: publicOrigin(request),
  });
  const createdIds = results.map((r) => r.id);

  await markOrderProcurement(order.id, createdIds);
  return NextResponse.json({ results });
}
