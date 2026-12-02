import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPurchaseOrderById } from "@/lib/server/purchaseOrders";
import { formatPrice } from "@/lib/utils";
import { PrintButton } from "@/components/po/PrintButton";
import { ConfirmReceiptButton } from "@/components/po/ConfirmReceiptButton";
import { Download } from "lucide-react";
import { AutoPrint } from "@/components/po/AutoPrint";
import { DocumentLetterhead } from "@/components/po/DocumentLetterhead";

export const metadata: Metadata = {
  title: "הזמנת רכש — AppElectric",
  description: "הזמנת רכש מ-AppElectric — כל מוצרי החשמל לבית ולמטבח",
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "AppElectric",
    title: "הזמנת רכש — AppElectric",
    description: "הזמנת רכש מ-AppElectric — כל מוצרי החשמל לבית ולמטבח",
    images: [{ url: "/quote-og.png", width: 1200, height: 630, alt: "AppElectric" }],
  },
};

/**
 * Public, unauthenticated document view of a purchase order — the link shared
 * with suppliers via WhatsApp/email. The PO id is a long random token (see
 * lib/utils#genId) so it doubles as an access key; there's no separate auth
 * gate here on purpose, the same way a shared invoice/quote link works.
 */
export default async function PurchaseOrderDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const po = await getPurchaseOrderById(id);
  if (!po) notFound();

  const total = po.items.reduce((sum, item) => sum + item.costPrice * item.quantity, 0);

  return (
    <>
      {/*
       * Print gets its own explicit rules instead of relying on Tailwind
       * screen utilities (min-h-screen, mx-auto) surviving @media print —
       * vh-based heights and auto-margins are notoriously unreliable once
       * Chrome switches to paginating a physical page, which is what was
       * clipping the document down to a corner of the printed/PDF page.
       */}
      <style>{`
        @media print {
          @page { margin: 14mm; }
          html, body { background: #fff !important; }
          #po-doc { max-width: none !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
        }
      `}</style>
      <div id="po-doc" className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
        <AutoPrint />
        <div className="flex items-start justify-end gap-4 print:hidden">
          <div className="flex flex-wrap gap-2">
            <a
              href={`/api/documents/po/${po.id}?download=1`}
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
              <h1 dir="ltr" className="text-end font-heading text-2xl font-semibold text-charcoal-900">{po.poNumber}</h1>
              <p className="mt-1 text-sm text-charcoal-500">הזמנת רכש מ-AppElectric</p>
            </div>
            <p className="text-sm text-charcoal-400">נוצרה ב-{new Date(po.createdAt).toLocaleDateString("he-IL")}</p>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-charcoal-400">ספק</dt>
              <dd className="text-sm font-medium text-charcoal-900">{po.supplierName}</dd>
            </div>
          </dl>

          <table className="mt-5 w-full table-fixed border-collapse text-sm">
            <colgroup>
              <col />
              <col className="w-16" />
              <col className="w-28" />
              <col className="w-28" />
            </colgroup>
            <thead>
              <tr className="border-b border-sand-300 bg-sand-50 text-xs text-charcoal-500">
                <th className="whitespace-nowrap px-2 py-2.5 text-start font-medium">מוצר</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-start font-medium">כמות</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-start font-medium">מחיר ליחידה</th>
                <th className="whitespace-nowrap px-2 py-2.5 text-start font-medium">סה&quot;כ</th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((item, i) => (
                <tr key={i} className="border-b border-sand-200 align-top">
                  <td className="px-2 py-3 font-medium text-charcoal-900">{item.productName}</td>
                  <td className="px-2 py-3 text-charcoal-700">{item.quantity}</td>
                  <td className="whitespace-nowrap px-2 py-3 text-charcoal-700">{formatPrice(item.costPrice)}</td>
                  <td className="whitespace-nowrap px-2 py-3 text-charcoal-700">{formatPrice(item.costPrice * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-sand-50">
                <td colSpan={3} className="px-2 py-3 text-start text-sm font-semibold text-charcoal-900">סה&quot;כ לתשלום</td>
                <td className="whitespace-nowrap px-2 py-3 text-base font-semibold text-charcoal-900">{formatPrice(total)}</td>
              </tr>
            </tfoot>
          </table>

          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {po.customerName && (
              <div>
                <dt className="text-xs text-charcoal-400">שם לתיאום הספקה</dt>
                <dd className="text-sm font-medium text-charcoal-900">{po.customerName}</dd>
              </div>
            )}
            {po.customerPhone && (
              <div>
                <dt className="text-xs text-charcoal-400">טלפון לתיאום הספקה</dt>
                <dd dir="ltr" className="text-end text-sm font-medium text-charcoal-900">{po.customerPhone}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs text-charcoal-400">כתובת להספקה (כתובת + עיר)</dt>
              <dd className="text-sm text-charcoal-900">{po.deliveryAddress}</dd>
            </div>
            {po.notes && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-charcoal-400">הערות</dt>
                <dd className="text-sm text-charcoal-900">{po.notes}</dd>
              </div>
            )}
          </dl>

          <p className="mt-6 border-t border-sand-200 pt-4 text-sm text-charcoal-600">
            לאחר קבלת ההזמנה לחצו על "קיבלתי את ההזמנה — היא בטיפול". תישלח אלינו תשובה אוטומטית, וההזמנה תישלח ללקוח לפי הפרטים לתיאום ההספקה.
          </p>
        </div>

        <div className="print:hidden">
          <ConfirmReceiptButton id={po.id} confirmedAt={po.confirmedAt} />
        </div>

        <p className="text-center text-xs text-charcoal-400 print:hidden">AppElectric — מכשירי חשמל ומטבח פרימיום</p>
      </div>
    </>
  );
}
