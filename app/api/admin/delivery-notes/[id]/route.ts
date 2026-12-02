import { NextResponse } from "next/server";
import { deleteDeliveryNote, markDeliveryNoteSeen } from "@/lib/server/deliveryNotes";

/** Marks a signed note as seen, which clears it from the notification bell. */
export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await markDeliveryNoteSeen(id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await deleteDeliveryNote(id);
  if (!ok) return NextResponse.json({ error: "תעודת המשלוח לא נמצאה" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
