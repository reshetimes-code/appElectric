import { NextResponse } from "next/server";
import { getQuotes, createQuote, type QuoteInput } from "@/lib/server/quotes";

export async function GET() {
  return NextResponse.json({ quotes: await getQuotes() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as QuoteInput;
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
  const quote = await createQuote({
    ...body,
    customerName: body.customerName.trim(),
    customerPhone: body.customerPhone.trim(),
    customerAddress: body.customerAddress?.trim() || undefined,
    customerCity: body.customerCity?.trim() || undefined,
    items: body.items.map((item) => ({ ...item, quantity: item.quantity || 1 })),
  });
  return NextResponse.json({ quote }, { status: 201 });
}
