"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Plus, X, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useDelayedPending } from "@/lib/hooks/useDelayedPending";
import { showError } from "@/lib/alert";
import { formatPrice } from "@/lib/utils";
import { useGlobalLoading } from "@/lib/context/GlobalLoadingContext";
import type { DeliveryNote } from "@/lib/types";

interface ItemRow {
  key: string;
  productName: string;
  price: string;
  quantity: string;
}

function emptyRow(): ItemRow {
  return { key: crypto.randomUUID(), productName: "", price: "", quantity: "1" };
}

const inputClass = "h-11 w-full rounded-[var(--radius-control)] border border-sand-300 px-3 text-sm";

/** The quote form; with kind="delivery" the same fields create a delivery note, or edit the given one. */
export function QuoteForm({ productNames, kind = "quote", note }: { productNames: string[]; kind?: "quote" | "delivery"; note?: DeliveryNote }) {
  const delivery = kind === "delivery";
  const router = useRouter();
  const { withLoading } = useGlobalLoading();
  const [customerName, setCustomerName] = useState(note?.customerName ?? "");
  const [customerPhone, setCustomerPhone] = useState(note?.customerPhone ?? "");
  const [customerEmail, setCustomerEmail] = useState(note?.customerEmail ?? "");
  const [customerAddress, setCustomerAddress] = useState(note?.customerAddress ?? "");
  const [customerCity, setCustomerCity] = useState(note?.customerCity ?? "");
  const [items, setItems] = useState<ItemRow[]>(() =>
    note ? note.items.map((i) => ({ key: crypto.randomUUID(), productName: i.productName, price: String(i.price || ""), quantity: String(i.quantity) })) : [emptyRow()],
  );
  const [discount, setDiscount] = useState(String(note?.discount ?? ""));
  const [validUntil, setValidUntil] = useState(note?.deliveryDate ?? "");
  const [notes, setNotes] = useState(note?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const showSpinner = useDelayedPending(saving, 500);

  const updateRow = (key: string, patch: Partial<ItemRow>) =>
    setItems((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const removeRow = (key: string) => setItems((rows) => (rows.length > 1 ? rows.filter((r) => r.key !== key) : rows));

  const subtotal = items.reduce((sum, r) => sum + (Number(r.price) || 0) * (Number(r.quantity) || 1), 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const filled = items.filter((r) => r.productName.trim());
    if (!customerName.trim() || !customerPhone.trim() || filled.length === 0) {
      showError("יש למלא שם וטלפון של הלקוח ולפחות מוצר אחד");
      return;
    }
    setSaving(true);
    const res = await withLoading(() =>
      fetch(note ? `/api/admin/delivery-notes/${note.id}` : delivery ? "/api/admin/delivery-notes" : "/api/admin/quotes", {
        method: note ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail: customerEmail.trim() || undefined,
          customerAddress: customerAddress.trim() || undefined,
          customerCity: customerCity.trim() || undefined,
          items: filled.map((r) => ({ productName: r.productName.trim(), price: Number(r.price) || 0, quantity: Number(r.quantity) || 1 })),
          discount: Number(discount) || undefined,
          [delivery ? "deliveryDate" : "validUntil"]: validUntil || undefined,
          notes: notes.trim() || undefined,
        }),
      }),
    );
    setSaving(false);
    if (res.ok) {
      const data = await res.json();
      router.push(delivery ? `/admin/delivery-notes/${data.note.id}` : `/admin/quotes/${data.quote.id}`);
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      showError(data.error || (note ? "שמירת התעודה נכשלה" : delivery ? "יצירת תעודת המשלוח נכשלה" : "יצירת הצעת המחיר נכשלה"));
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">שם הלקוח *</label>
          <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">טלפון *</label>
          <input dir="ltr" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className={`${inputClass} text-end`} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">אימייל (אופציונלי)</label>
          <input dir="ltr" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className={`${inputClass} text-end`} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">כתובת (אופציונלי)</label>
          <input value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">עיר (אופציונלי)</label>
          <input value={customerCity} onChange={(e) => setCustomerCity(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm text-charcoal-600">מוצרים *</label>
        <datalist id="quote-product-names">
          {productNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <div className="flex flex-col gap-3">
          {items.map((row) => (
            <div key={row.key} className="flex flex-col gap-2 rounded-[var(--radius-control)] border border-sand-200 bg-[antiquewhite] p-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1 block text-xs text-charcoal-500">שם המוצר (אפשר לבחור מהקטלוג או להקליד)</label>
                <input
                  list="quote-product-names"
                  value={row.productName}
                  onChange={(e) => updateRow(row.key, { productName: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:w-24">
                <label className="mb-1 block text-xs text-charcoal-500">כמות</label>
                <input type="number" min={1} value={row.quantity} onChange={(e) => updateRow(row.key, { quantity: e.target.value })} className={inputClass} />
              </div>
              <div className="sm:w-32">
                <label className="mb-1 block text-xs text-charcoal-500">מחיר ליחידה (₪)</label>
                <input type="number" placeholder="0" value={row.price} onChange={(e) => updateRow(row.key, { price: e.target.value })} className={inputClass} />
              </div>
              <button
                type="button"
                onClick={() => removeRow(row.key)}
                disabled={items.length === 1}
                aria-label="הסרת מוצר"
                className="flex h-11 w-11 shrink-0 items-center justify-center self-end rounded-[var(--radius-control)] text-charcoal-400 hover:bg-sand-100 hover:text-charcoal-800 disabled:opacity-30"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setItems((rows) => [...rows, emptyRow()])} className="mt-3 flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
          <Plus size={15} />
          הוספת מוצר
        </button>
      </div>

      <div className="h-2" aria-hidden />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">הנחה (₪, אופציונלי)</label>
          <input type="number" placeholder="0" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-charcoal-600">{delivery ? "תאריך אספקה (אופציונלי)" : "תוקף ההצעה עד (אופציונלי)"}</label>
          <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm text-charcoal-600">הערות (אופציונלי)</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full rounded-[var(--radius-control)] border border-sand-300 p-3 text-sm" />
        </div>
      </div>

      <p className="text-sm text-charcoal-600">
        {delivery ? 'סה"כ לתעודה' : 'סה"כ להצעה'}: <span className="text-lg font-semibold text-charcoal-900">{formatPrice(total)}</span>
      </p>

      <Button type="submit" size="lg" disabled={saving} className="self-start">
        {showSpinner ? <Spinner size={17} /> : note ? <Save size={17} /> : <Send size={17} />}
        {note ? (saving ? "שומר..." : "שמירת שינויים") : saving ? "יוצר..." : delivery ? "יצירת תעודת משלוח" : "יצירת הצעת מחיר"}
      </Button>
    </form>
  );
}
