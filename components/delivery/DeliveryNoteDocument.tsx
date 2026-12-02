import { DocumentLetterhead } from "@/components/po/DocumentLetterhead";
import { formatPrice } from "@/lib/utils";
import type { DeliveryNote } from "@/lib/types";

/** The delivery note itself, shown both to the customer and in the admin panel. */
export function DeliveryNoteDocument({ note }: { note: DeliveryNote }) {
  const subtotal = note.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = Math.min(note.discount ?? 0, subtotal);
  const fields = [
    ["לכבוד", note.customerName],
    ["טלפון", note.customerPhone],
    ["כתובת", [note.customerAddress, note.customerCity].filter(Boolean).join(", ")],
    ["תאריך אספקה", note.deliveryDate ? new Date(note.deliveryDate).toLocaleDateString("he-IL") : ""],
  ].filter(([, value]) => value);

  return (
    <div className="min-w-0 break-words rounded-[var(--radius-card)] border border-sand-300 bg-white p-5 sm:p-8 print:border-0 print:p-0">
      <DocumentLetterhead />
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand-200 pb-4">
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900">תעודת משלוח</h1>
        <div className="text-end">
          <p dir="ltr" className="text-lg font-semibold text-charcoal-900">{note.noteNumber}</p>
          <p className="text-xs text-charcoal-500">{new Date(note.createdAt).toLocaleDateString("he-IL")}</p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-charcoal-400">{label}</dt>
            <dd className="text-sm text-charcoal-900">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="overflow-hidden rounded-[var(--radius-control)] border border-sand-200">
        {note.items.map((item, i) => (
          <div key={i} className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 p-3 text-sm last:border-none">
            <span className="min-w-0 max-w-full font-medium text-charcoal-900">{item.productName}</span>
            <span className="min-w-0 max-w-full text-charcoal-600">
              כמות: {item.quantity} · מחיר: {formatPrice(item.price)} · סה&quot;כ: <strong>{formatPrice(item.price * item.quantity)}</strong>
            </span>
          </div>
        ))}
        {discount > 0 && (
          <div className="flex justify-between gap-3 bg-sand-50 p-3 text-sm text-charcoal-700">
            <span>הנחה</span>
            <span>-{formatPrice(discount)}</span>
          </div>
        )}
        <div className="flex justify-between gap-3 bg-sand-50 p-3 text-base font-semibold text-charcoal-900">
          <span>סה&quot;כ</span>
          <span>{formatPrice(subtotal - discount)}</span>
        </div>
      </div>

      {note.notes && <p className="mt-4 whitespace-pre-line text-sm text-charcoal-700">{note.notes}</p>}

      {note.signature && (
        <div className="mt-6 border-t border-sand-200 pt-4">
          <p className="text-sm text-charcoal-700">
            התקבל ונחתם על ידי <strong>{note.signature.name}</strong> ·{" "}
            {new Date(note.signature.signedAt).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" })}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={note.signature.image} alt="חתימת הלקוח" className="mt-2 h-24 w-auto max-w-full" />
        </div>
      )}
    </div>
  );
}
