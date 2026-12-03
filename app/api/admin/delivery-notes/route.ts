import { NextResponse } from "next/server";
import { getDeliveryNotes, createDeliveryNote, type DeliveryNoteInput } from "@/lib/server/deliveryNotes";
import { parseDeliveryNoteInput } from "@/lib/server/deliveryNoteInput";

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
  const parsed = parseDeliveryNoteInput((await request.json()) as DeliveryNoteInput);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const note = await createDeliveryNote(parsed.input);
  return NextResponse.json({ note }, { status: 201 });
}
