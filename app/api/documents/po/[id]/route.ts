import { getPurchaseOrderById } from "@/lib/server/purchaseOrders";
import { buildPurchaseOrderPdf } from "@/lib/server/pdfDocs";

export const dynamic = "force-dynamic";

// Public by design (the unguessable id is the access token, same model as /po/[id]).
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const po = await getPurchaseOrderById(id);
  if (!po) return new Response("Not found", { status: 404 });
  const bytes = await buildPurchaseOrderPdf(po);
  const download = new URL(request.url).searchParams.get("download") === "1";
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${po.poNumber}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
