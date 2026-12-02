import { NextResponse } from "next/server";
import { getOrders, createOrder } from "@/lib/server/orders";
import { getAllProducts } from "@/lib/server/adminProducts";
import { genId } from "@/lib/utils";

export async function GET() {
  return NextResponse.json({ orders: await getOrders() });
}

/** Manual order entered by the admin (phone/WhatsApp customer). Prices are per-line and editable. */
export async function POST(request: Request) {
  const body = (await request.json()) as {
    customer?: { name?: string; phone?: string; email?: string; address?: string; city?: string };
    lines?: { productId?: string; customName?: string; quantity: number; price: number }[];
    notes?: string;
  };
  const c = body.customer ?? {};
  if (!c.name?.trim() || !c.phone?.trim()) return NextResponse.json({ error: "יש להזין שם וטלפון" }, { status: 400 });
  const products = await getAllProducts();
  const lines = (body.lines ?? [])
    .filter((l) => l.quantity > 0 && (l.customName?.trim() || products.some((p) => p.id === l.productId)))
    .map((l) => {
      const id = genId("line");
      const custom = l.customName?.trim();
      return {
      id,
      productId: custom ? `custom-${id}` : (l.productId as string),
      customName: custom ? custom.slice(0, 200) : undefined,
      quantity: Math.floor(l.quantity),
      services: [],
      priceOverride: Number.isFinite(l.price) && l.price >= 0 ? l.price : undefined,
      };
    });
  if (lines.length === 0) return NextResponse.json({ error: "יש להוסיף לפחות מוצר אחד" }, { status: 400 });
  const subtotal = lines.reduce(
    (sum, l) => sum + (l.priceOverride ?? products.find((p) => p.id === l.productId)?.price ?? 0) * l.quantity,
    0,
  );
  const order = await createOrder(
    {
      lines,
      subtotal,
      deliveryOption: "scheduled",
      customer: {
        name: c.name.trim(),
        phone: c.phone.trim(),
        email: c.email?.trim() || undefined,
        address: c.address?.trim() ?? "",
        city: c.city?.trim() ?? "",
      },
      notes: body.notes?.trim() || undefined,
    },
    { silent: true },
  );
  return NextResponse.json({ order });
}
