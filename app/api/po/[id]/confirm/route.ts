import { NextResponse } from "next/server";
import { confirmPurchaseOrder } from "@/lib/server/purchaseOrders";
import { sendSupplierConfirmedEmail } from "@/lib/server/email";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

// Public by design: the supplier opens the purchase-order link from their email and presses
// "קיבלתי את ההזמנה". The long random PO id is the access key (same model as /po/[id]).
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const allowed = await checkRateLimit("po-confirm", getClientIp(request), 30, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json({ error: "יותר מדי ניסיונות" }, { status: 429 });

  const { id } = await params;
  const result = await confirmPurchaseOrder(id);
  if (!result) return NextResponse.json({ error: "הזמנה לא נמצאה" }, { status: 404 });
  // Only the first confirmation notifies the owner (a double click must not spam the inbox).
  if (result.first) await sendSupplierConfirmedEmail(result.po);
  return NextResponse.json({ ok: true });
}
