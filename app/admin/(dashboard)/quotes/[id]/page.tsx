import { notFound } from "next/navigation";
import { getQuoteById, quoteTotals } from "@/lib/server/quotes";
import { QuoteActions } from "@/components/admin/QuoteActions";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatPrice } from "@/lib/utils";
import { LEGAL_ENTITY_NAME_HE, PHONE_DISPLAY } from "@/lib/siteConfig";

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const quote = await getQuoteById(id);
  if (!quote) notFound();
  const { subtotal, discount, total } = quoteTotals(quote);
  const validUntil = quote.validUntil ? new Date(quote.validUntil).toLocaleDateString("he-IL") : null;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="print:hidden">
        <Breadcrumbs items={[{ label: "הצעות מחיר", href: "/admin/quotes" }, { label: quote.quoteNumber }]} />
      </div>

      <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-6 print:border-none print:p-0">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-200 pb-4">
          <div>
            <p className="font-heading text-xl font-semibold text-charcoal-900">הצעת מחיר</p>
            <p className="text-sm text-charcoal-500">{LEGAL_ENTITY_NAME_HE} · AppElectric · {PHONE_DISPLAY}</p>
          </div>
          <div className="text-end">
            <p dir="ltr" className="text-lg font-semibold text-charcoal-900">{quote.quoteNumber}</p>
            <p className="text-xs text-charcoal-500">{new Date(quote.createdAt).toLocaleDateString("he-IL")}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-charcoal-400">לכבוד</dt>
            <dd className="text-sm font-medium text-charcoal-900">{quote.customerName}</dd>
          </div>
          <div>
            <dt className="text-xs text-charcoal-400">טלפון</dt>
            <dd dir="ltr" className="text-end text-sm text-charcoal-900">{quote.customerPhone}</dd>
          </div>
          {quote.customerEmail && (
            <div>
              <dt className="text-xs text-charcoal-400">אימייל</dt>
              <dd dir="ltr" className="text-end text-sm text-charcoal-900">{quote.customerEmail}</dd>
            </div>
          )}
          {(quote.customerAddress || quote.customerCity) && (
            <div>
              <dt className="text-xs text-charcoal-400">כתובת</dt>
              <dd className="text-sm text-charcoal-900">{[quote.customerAddress, quote.customerCity].filter(Boolean).join(", ")}</dd>
            </div>
          )}
        </dl>

        <div className="overflow-hidden rounded-[var(--radius-control)] border border-sand-200">
          {quote.items.map((item, i) => (
            <div key={i} className="flex items-center justify-between gap-3 border-b border-sand-200 p-3 text-sm last:border-none">
              <span className="font-medium text-charcoal-900">{item.productName}</span>
              <span className="shrink-0 text-charcoal-600">
                כמות: {item.quantity} · מחיר: {formatPrice(item.price)} · סה&quot;כ: <strong>{formatPrice(item.price * item.quantity)}</strong>
              </span>
            </div>
          ))}
          {discount > 0 && (
            <>
              <div className="flex justify-between gap-3 bg-sand-50 p-3 text-sm text-charcoal-700">
                <span>סכום ביניים</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-3 bg-sand-50 p-3 text-sm text-charcoal-700">
                <span>הנחה</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            </>
          )}
          <div className="flex justify-between gap-3 bg-sand-50 p-3 text-base font-semibold text-charcoal-900">
            <span>סה&quot;כ להצעה</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        {(validUntil || quote.notes) && (
          <div className="mt-4 text-sm text-charcoal-700">
            {validUntil && <p>ההצעה בתוקף עד {validUntil}.</p>}
            {quote.notes && <p className="mt-1 whitespace-pre-line">{quote.notes}</p>}
          </div>
        )}
      </div>

      <QuoteActions quote={quote} total={total} />
    </div>
  );
}
