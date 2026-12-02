import { getQuoteById } from "@/lib/server/quotes";
import { buildQuotePdf } from "@/lib/server/pdfDocs";

export const dynamic = "force-dynamic";

// Public by design (the unguessable id is the access token, same model as /po/[id]) so the link can be
// opened by the customer from WhatsApp / email. `?download=1` forces a file download instead of inline view.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quote = await getQuoteById(id);
  if (!quote) return new Response("Not found", { status: 404 });
  const bytes = await buildQuotePdf(quote);
  const download = new URL(request.url).searchParams.get("download") === "1";
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${quote.quoteNumber}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
