import { NextResponse } from "next/server";
import { updatePurchaseOrder, updatePurchaseOrderStatus, deletePurchaseOrder, type PurchaseOrderInput } from "@/lib/server/purchaseOrders";
import type { PurchaseOrderStatus } from "@/lib/types";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json()) as { status: PurchaseOrderStatus; sentVia?: "whatsapp" | "email" };
  const po = await updatePurchaseOrderStatus(id, body.status, body.sentVia);
  if (!po) return NextResponse.json({ error: "הזמנת רכש לא נמצאה" }, { status: 404 });
  return NextResponse.json({ purchaseOrder: po });
}

/** Edits the order's content (supplier, products, address, notes). */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json()) as PurchaseOrderInput;
  if (!body.supplierId || !body.deliveryAddress?.trim()) {
    return NextResponse.json({ error: "יש למלא ספק וכתובת להספקה" }, { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "יש להוסיף לפחות מוצר אחד" }, { status: 400 });
  }
  for (const item of body.items) {
    if (!item.productName?.trim()) return NextResponse.json({ error: "יש למלא שם מוצר לכל פריט" }, { status: 400 });
    if (!Number.isFinite(item.costPrice) || item.costPrice < 0) return NextResponse.json({ error: "מחיר עלות לא תקין" }, { status: 400 });
  }
  const po = await updatePurchaseOrder(id, {
    supplierId: body.supplierId,
    supplierName: body.supplierName,
    supplierEmail: body.supplierEmail,
    supplierWhatsapp: body.supplierWhatsapp,
    items: body.items.map((i) => ({ productName: i.productName.trim(), costPrice: i.costPrice, quantity: i.quantity || 1 })),
    deliveryAddress: body.deliveryAddress.trim(),
    notes: body.notes?.trim() || undefined,
  });
  if (!po) return NextResponse.json({ error: "הזמנת רכש לא נמצאה" }, { status: 404 });
  return NextResponse.json({ purchaseOrder: po });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await deletePurchaseOrder(id);
  if (!ok) return NextResponse.json({ error: "הזמנת רכש לא נמצאה" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
