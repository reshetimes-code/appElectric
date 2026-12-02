import { NextResponse } from "next/server";
import { deleteQuote, updateQuote, type QuoteInput } from "@/lib/server/quotes";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json()) as Partial<QuoteInput>;
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "יש להשאיר לפחות מוצר אחד" }, { status: 400 });
  }
  for (const item of body.items) {
    if (!item.productName?.trim()) return NextResponse.json({ error: "יש למלא שם לכל שורה" }, { status: 400 });
    if (!Number.isFinite(item.price) || item.price < 0) return NextResponse.json({ error: "מחיר לא תקין" }, { status: 400 });
  }
  const quote = await updateQuote(id, {
    items: body.items.map((item) => ({ productName: item.productName.trim(), price: item.price, quantity: item.quantity || 1 })),
    discount: body.discount || undefined,
    validUntil: body.validUntil || undefined,
    notes: body.notes?.trim() || undefined,
  });
  if (!quote) return NextResponse.json({ error: "הצעת המחיר לא נמצאה" }, { status: 404 });
  return NextResponse.json({ quote });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await deleteQuote(id);
  if (!ok) return NextResponse.json({ error: "הצעת המחיר לא נמצאה" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
