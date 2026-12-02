import { NextResponse } from "next/server";
import { signDeliveryNote } from "@/lib/server/deliveryNotes";
import { sendDeliverySignedEmails } from "@/lib/server/email";
import { buildDeliveryNotePdf } from "@/lib/server/pdfDocs";
import { checkRateLimit, getClientIp } from "@/lib/server/rateLimit";

/** Accepts only a real PNG of a sane size: a fake or huge image would break (or exhaust) PDF generation later. */
function isSignaturePng(image: string): boolean {
  if (image.length > 200_000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(image)) return false;
  const head = Buffer.from(image.slice(22, 22 + 32), "base64");
  if (head.length < 24 || head.toString("hex", 0, 8) !== "89504e470d0a1a0a" || head.toString("latin1", 12, 16) !== "IHDR") return false;
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  return width > 0 && width <= 1200 && height > 0 && height <= 600;
}

// Public by design: the customer signs from the link they were sent. The long random id is the access key.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const allowed = await checkRateLimit("delivery-sign", getClientIp(request), 30, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json({ error: "יותר מדי ניסיונות" }, { status: 429 });

  const body = (await request.json().catch(() => ({}))) as { name?: unknown; image?: unknown };
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const image = typeof body.image === "string" ? body.image : "";
  if (!name) return NextResponse.json({ error: "יש למלא את שם החותם" }, { status: 400 });
  if (!isSignaturePng(image)) {
    return NextResponse.json({ error: "החתימה לא תקינה, נסו לחתום שוב" }, { status: 400 });
  }

  const { id } = await params;
  const note = await signDeliveryNote(id, name, image);
  if (!note) return NextResponse.json({ error: "תעודת המשלוח לא נמצאה" }, { status: 404 });
  if (note === "already") return NextResponse.json({ error: "תעודת המשלוח כבר נחתמה" }, { status: 409 });

  // The signature is already saved; a mail or PDF problem must not tell the customer it failed.
  try {
    const origin = process.env.NODE_ENV === "production" ? "https://appelectric.co.il" : new URL(request.url).origin;
    await sendDeliverySignedEmails(note, `${origin}/delivery/${note.id}`, await buildDeliveryNotePdf(note));
  } catch (err) {
    console.error("[delivery] failed to notify about signature:", err);
  }
  return NextResponse.json({ ok: true });
}
