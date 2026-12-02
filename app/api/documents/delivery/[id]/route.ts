import { getDeliveryNoteById } from "@/lib/server/deliveryNotes";
import { buildDeliveryNotePdf } from "@/lib/server/pdfDocs";

export const dynamic = "force-dynamic";

// Public by design (the unguessable id is the access token). `?download=1` forces a file download.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getDeliveryNoteById(id);
  if (!note) return new Response("Not found", { status: 404 });
  const bytes = await buildDeliveryNotePdf(note);
  const download = new URL(request.url).searchParams.get("download") === "1";
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${note.noteNumber}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
