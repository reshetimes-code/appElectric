import { NextResponse } from "next/server";
import { createOrder } from "@/lib/server/orders";
import { buildPublicOrder } from "@/lib/server/publicOrder";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

// Public: checkout submits here to place an order. Demo/dev checkout — no live
// payment gateway is connected (see README "What's next"). The order is
// generated and persisted server-side (visible to admin at /admin/orders) so
// the confirmation flow is fully real end-to-end without implying an actual
// charge occurred.
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const allowed = await checkRateLimit("order-create", ip, 15, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json({ error: "יותר מדי הזמנות — נסו שוב מאוחר יותר" }, { status: 429 });

  const input = await buildPublicOrder(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "פרטי הזמנה חסרים" }, { status: 400 });
  const order = await createOrder(input);
  return NextResponse.json({ order }, { status: 201 });
}
