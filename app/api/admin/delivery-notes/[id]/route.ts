import { NextResponse } from "next/server";
import { deleteDeliveryNote, markDeliveryNoteSeen, updateDeliveryNote, type DeliveryNoteInput } from "@/lib/server/deliveryNotes";
import { parseDeliveryNoteInput } from "@/lib/server/deliveryNoteInput";

/** Marks a signed note as seen, which clears it from the notification bell. */
export async function PATCH(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await markDeliveryNoteSeen(id);
  return NextResponse.json({ ok: true });
}

/** Edits an unsigned note. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = parseDeliveryNoteInput((await request.json()) as DeliveryNoteInput);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const note = await updateDeliveryNote(id, parsed.input);
  if (!note) return NextResponse.json({ error: "תעודת המשלוח לא נמצאה" }, { status: 404 });
  if (note === "signed") return NextResponse.json({ error: "תעודה חתומה לא ניתנת לעריכה" }, { status: 409 });
  return NextResponse.json({ note });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = await deleteDeliveryNote(id);
  if (!ok) return NextResponse.json({ error: "תעודת המשלוח לא נמצאה" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
