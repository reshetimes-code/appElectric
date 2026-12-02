import { NextResponse } from "next/server";
import { publicOrigin } from "@/lib/server/siteUrl";
import { getAllProducts } from "@/lib/server/adminProducts";
import { getProductCosts } from "@/lib/server/productCosts";
import { getProductSuppliers } from "@/lib/server/productSuppliers";
import { getSuppliers } from "@/lib/server/suppliers";
import { createAndSendPurchaseOrders } from "@/lib/server/procurement";
import type { PurchaseOrderItem } from "@/lib/types";

// Store-stock restock in one shot: every chosen product is routed to its own supplier, one purchase order
// is created per supplier and each supplier is emailed only its own products.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    items?: { productId: string; quantity: number }[];
    deliveryAddress?: string;
    notes?: string;
  } | null;
  if (!body || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "יש לבחור לפחות מוצר אחד" }, { status: 400 });
  }
  if (!body.deliveryAddress?.trim()) return NextResponse.json({ error: "יש למלא כתובת להספקה" }, { status: 400 });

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
  for (const it of body.items) {
    const product = productMap.get(it.productId);
    if (!product) return NextResponse.json({ error: "מוצר לא נמצא" }, { status: 404 });
    const quantity = Math.floor(Number(it.quantity));
    if (!Number.isFinite(quantity) || quantity < 1) {
      return NextResponse.json({ error: `כמות לא תקינה: ${product.nameHe}` }, { status: 400 });
    }
    const supplierId = assignments[it.productId];
    if (!supplierId || !supplierMap.has(supplierId)) {
      unassigned.push(product.nameHe);
      continue;
    }
    const list = groups.get(supplierId) ?? [];
    list.push({ productName: product.nameHe, costPrice: costs[it.productId] ?? 0, quantity });
    groups.set(supplierId, list);
  }
  if (unassigned.length) {
    return NextResponse.json({ error: `יש לשייך ספק לכל המוצרים: ${unassigned.join(", ")}` }, { status: 400 });
  }

  const results = await createAndSendPurchaseOrders({
    groups,
    suppliers: supplierMap,
    deliveryAddress: body.deliveryAddress.trim(),
    notes: body.notes?.trim() || "מילוי מלאי לחנות",
    origin: publicOrigin(request),
  });
  return NextResponse.json({ results }, { status: 201 });
}
