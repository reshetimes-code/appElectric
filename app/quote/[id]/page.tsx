import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getQuoteById, quoteTotals } from "@/lib/server/quotes";
import { formatPrice } from "@/lib/utils";
import { PrintButton } from "@/components/po/PrintButton";
import { DocumentLetterhead } from "@/components/po/DocumentLetterhead";

export const dynamic = "force-dynamic";

/** Link preview (WhatsApp, email, etc.) — shows the AppElectric logo instead of a bare URL. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const quote = await getQuoteById(id);
  const title = quote ? `הצעת מחיר ${quote.quoteNumber} — AppElectric` : "הצעת מחיר — AppElectric";
  const description = quote ? `הצעת מחיר עבור ${quote.customerName} מ-AppElectric — כל מוצרי החשמל לבית ולמטבח` : "הצעת מחיר מ-AppElectric";
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "AppElectric",
      title,
      description,
      images: [{ url: "/quote-og.png", width: 1200, height: 630, alt: "AppElectric" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/quote-og.png"] },
  };
}

/** Public quote page — the link shared with the customer. The long random id is the access key, same model as /po/[id]. */
export default async function QuoteDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quote = await getQuoteById(id);
  if (!quote) notFound();
  const { subtotal, total } = quoteTotals(quote);
  const discount = quote.discount ?? 0;

  return (
    <>
      <style>{`
        @media print {
          @page { margin: 14mm; }
          html, body { background: #fff !important; }
          #quote-doc { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
        }
      `}</style>
      <div id="quote-doc" className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
        <div className="flex items-start justify-end gap-4 print:hidden">
          <div className="flex flex-wrap gap-2">
            <a
              href={`/api/documents/quote/${quote.id}?download=1`}
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
            >
              <Download size={17} />
              הורדת PDF
            </a>
            <PrintButton />
          </div>
        </div>

        <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-6 sm:p-8 print:border-0 print:p-0">
          <DocumentLetterhead />

          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-200 pb-5">
            <div>
              <h1 dir="ltr" className="text-end font-heading text-2xl font-semibold text-charcoal-900">{quote.quoteNumber}</h1>
              <p className="mt-1 text-sm text-charcoal-500">הצעת מחיר מ-AppElectric</p>
            </div>
            <p className="text-sm text-charcoal-400">{new Date(quote.createdAt).toLocaleDateString("he-IL")}</p>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-charcoal-400">לכבוד</dt>
              <dd className="text-sm font-medium text-charcoal-900">{quote.customerName}</dd>
            </div>
            {(quote.customerAddress || quote.customerCity) && (
              <div>
                <dt className="text-xs text-charcoal-400">כתובת</dt>
                <dd className="text-sm text-charcoal-900">{[quote.customerAddress, quote.customerCity].filter(Boolean).join(", ")}</dd>
              </div>
            )}
            {quote.validUntil && (
              <div>
                <dt className="text-xs text-charcoal-400">תוקף ההצעה</dt>
                <dd className="text-sm text-charcoal-900">עד {new Date(quote.validUntil).toLocaleDateString("he-IL")}</dd>
              </div>
            )}
          </dl>

          <table className="mt-5 w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-sand-300 text-xs text-charcoal-400">
                <th className="pb-2 text-start font-normal">מוצר</th>
                <th className="pb-2 text-start font-normal">כמות</th>
                <th className="pb-2 text-start font-normal">מחיר ליחידה</th>
                <th className="pb-2 text-start font-normal">סה&quot;כ</th>
              </tr>
            </thead>
            <tbody>
              {quote.items.map((item, i) => (
                <tr key={i} className="border-b border-sand-200">
                  <td className="py-2 pe-2 font-medium text-charcoal-900">{item.productName}</td>
                  <td className="py-2 pe-2 text-charcoal-700">{item.quantity}</td>
                  <td className="py-2 pe-2 text-charcoal-700">{formatPrice(item.price)}</td>
                  <td className="py-2 text-charcoal-700">{formatPrice(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              {discount > 0 && (
                <>
                  <tr>
                    <td colSpan={3} className="pt-3 text-end text-sm text-charcoal-600">סכום ביניים</td>
                    <td className="pt-3 text-charcoal-700">{formatPrice(subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="pt-1 text-end text-sm text-charcoal-600">הנחה</td>
                    <td className="pt-1 text-charcoal-700">-{formatPrice(discount)}</td>
                  </tr>
                </>
              )}
              <tr>
                <td colSpan={3} className="pt-3 text-end text-sm font-semibold text-charcoal-900">סה&quot;כ להצעה</td>
                <td className="pt-3 text-base font-semibold text-charcoal-900">{formatPrice(total)}</td>
              </tr>
            </tfoot>
          </table>

          {quote.notes && (
            <div className="mt-5">
              <p className="text-xs text-charcoal-400">הערות</p>
              <p className="whitespace-pre-line text-sm text-charcoal-900">{quote.notes}</p>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-charcoal-400 print:hidden">AppElectric — מכשירי חשמל ומטבח פרימיום</p>
      </div>
    </>
  );
}
