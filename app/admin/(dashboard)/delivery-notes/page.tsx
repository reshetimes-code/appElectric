import Link from "next/link";
import { Plus, PackageCheck, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { getDeliveryNotes } from "@/lib/server/deliveryNotes";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";

export const dynamic = "force-dynamic";

export default async function AdminDeliveryNotesPage() {
  const notes = await getDeliveryNotes();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-charcoal-900">תעודות משלוח</h1>
          <p className="mt-1 text-sm text-charcoal-500">שליחה ללקוח ב-WhatsApp או במייל, וחתימה דיגיטלית על הקבלה.</p>
        </div>
        <Button href="/admin/delivery-notes/new">
          <Plus size={17} />
          תעודת משלוח חדשה
        </Button>
      </div>

      <ListSearch placeholder="חיפוש תעודת משלוח — מספר תעודה, שם לקוח, טלפון, מייל, כתובת, מוצר…" />

      {notes.length === 0 ? (
        <div className="rounded-[var(--radius-card)] border border-dashed border-sand-300 p-8 text-center text-sm text-charcoal-500">
          <PackageCheck size={24} className="mx-auto mb-2 text-charcoal-300" />
          עדיין אין תעודות משלוח.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
          {notes.map((n) => (
            <div key={n.id} data-search={searchText(n.noteNumber, n.customerName, n.customerPhone, n.customerEmail, n.customerAddress, n.customerCity, n.notes, n.signature?.name, n.signature ? "נחתמה" : "ממתינה לחתימה", n.items.map((i) => i.productName).join(" "), new Date(n.createdAt).toLocaleDateString("he-IL"))} className="relative flex flex-wrap items-center gap-3 border-b border-sand-200 p-4 last:border-none hover:bg-sand-50">
              <Link href={`/admin/delivery-notes/${n.id}`} className="absolute inset-0" aria-label={n.noteNumber} />
              <span dir="ltr" className="pointer-events-none w-24 shrink-0 text-sm font-semibold text-charcoal-900">{n.noteNumber}</span>
              <div className="pointer-events-none min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-charcoal-900">{n.customerName}</p>
                <p className="text-xs text-charcoal-500">
                  {n.items.length === 1 ? n.items[0].productName : `${n.items.length} מוצרים`} · {new Date(n.createdAt).toLocaleDateString("he-IL")}
                </p>
              </div>
              <span className={`pointer-events-none text-xs font-medium ${n.signature ? "text-green-700" : "text-charcoal-500"}`}>
                {n.signature ? "נחתמה ✓" : "ממתינה לחתימה"}
              </span>
              {!n.signature && (
                <Link href={`/admin/delivery-notes/${n.id}/edit`} aria-label={`עריכת ${n.noteNumber}`} title="עריכה" className="relative z-10 shrink-0 rounded-full p-1.5 text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-900">
                  <Pencil size={15} />
                </Link>
              )}
              <DeleteEntityButton endpoint={`/api/admin/delivery-notes/${n.id}`} confirmMessage={`למחוק את תעודת המשלוח ${n.noteNumber}?`} label="מחיקת תעודת משלוח" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
