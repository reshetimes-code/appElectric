import Link from "next/link";
import { Plus, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { getQuotes, quoteTotals } from "@/lib/server/quotes";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";
import { formatPrice } from "@/lib/utils";

export default async function AdminQuotesPage() {
  const quotes = await getQuotes();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הצעות מחיר</h1>
          <p className="mt-1 text-sm text-charcoal-500">יצירת הצעות מחיר ללקוחות, הדפסה ושליחה ב-WhatsApp.</p>
        </div>
        <Button href="/admin/quotes/new">
          <Plus size={17} />
          הצעת מחיר חדשה
        </Button>
      </div>

      <ListSearch placeholder="חיפוש הצעת מחיר — מספר הצעה, שם לקוח, טלפון, מייל, כתובת, מוצר…" />

      {quotes.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-sand-300 p-8 text-center text-sm text-charcoal-500">
          <FileSpreadsheet size={24} className="mx-auto mb-2 text-charcoal-300" />
          עדיין אין הצעות מחיר.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
          {quotes.map((q) => (
            <div key={q.id} data-search={searchText(q.quoteNumber, q.customerName, q.customerPhone, q.customerEmail, q.customerAddress, q.customerCity, q.notes, q.items.map((i) => i.productName).join(" "), new Date(q.createdAt).toLocaleDateString("he-IL"), quoteTotals(q).total)} className="relative flex flex-wrap items-center gap-3 border-b border-sand-200 p-4 last:border-none hover:bg-sand-50">
              <Link href={`/admin/quotes/${q.id}`} className="absolute inset-0" aria-label={q.quoteNumber} />
              <span dir="ltr" className="pointer-events-none w-24 shrink-0 text-sm font-semibold text-charcoal-900">{q.quoteNumber}</span>
              <div className="pointer-events-none min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-charcoal-900">{q.customerName}</p>
                <p className="text-xs text-charcoal-500">
                  {q.items.length === 1 ? q.items[0].productName : `${q.items.length} מוצרים`} · {new Date(q.createdAt).toLocaleDateString("he-IL")}
                </p>
              </div>
              <span className="pointer-events-none w-28 shrink-0 text-sm text-charcoal-600">{formatPrice(quoteTotals(q).total)}</span>
              <DeleteEntityButton endpoint={`/api/admin/quotes/${q.id}`} confirmMessage={`למחוק את הצעת המחיר ${q.quoteNumber}?`} label="מחיקת הצעת מחיר" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
