import { NextResponse } from "next/server";
import { getDeliveryNotes, createDeliveryNote, type DeliveryNoteInput } from "@/lib/server/deliveryNotes";

export const dynamic = "force-dynamic";

export async function GET() {
  // The signature images are left out: this list is polled by the notification bell.
  const notes = (await getDeliveryNotes()).map(({ signature, ...n }) => ({
    ...n,
    signature: signature && { name: signature.name, signedAt: signature.signedAt },
  }));
  return NextResponse.json({ notes });
}

export async function POST(request: Request) {
  const body = (await request.json()) as DeliveryNoteInput;
  if (!body.customerName?.trim() || !body.customerPhone?.trim()) {
    return NextResponse.json({ error: "יש למלא שם וטלפון של הלקוח" }, { status: 400 });
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "יש להוסיף לפחות מוצר אחד" }, { status: 400 });
  }
  for (const item of body.items) {
    if (!item.productName?.trim()) return NextResponse.json({ error: "יש למלא שם מוצר לכל פריט" }, { status: 400 });
    if (!Number.isFinite(item.price) || item.price < 0) return NextResponse.json({ error: "מחיר לא תקין" }, { status: 400 });
  }
  const note = await createDeliveryNote({
    customerName: body.customerName.trim(),
    customerPhone: body.customerPhone.trim(),
    customerEmail: body.customerEmail?.trim() || undefined,
    customerAddress: body.customerAddress?.trim() || undefined,
    customerCity: body.customerCity?.trim() || undefined,
    items: body.items.map((i) => ({ productName: i.productName.trim(), price: i.price, quantity: i.quantity || 1 })),
    discount: body.discount || undefined,
    deliveryDate: body.deliveryDate || undefined,
    notes: body.notes?.trim() || undefined,
  });
  return NextResponse.json({ note }, { status: 201 });
}
