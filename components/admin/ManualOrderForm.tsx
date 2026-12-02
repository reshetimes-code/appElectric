"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { showError } from "@/lib/alert";

interface P {
  id: string;
  name: string;
  price: number;
}
interface Row {
  productId: string;
  /** Free-text product not in the catalog. */
  customName?: string;
  custom?: boolean;
  quantity: string;
  price: string;
}

const input = "h-11 w-full rounded-[var(--radius-control)] border border-sand-300 px-3 text-sm";

/** Admin-entered order (customer ordered by phone / WhatsApp). Appears in the orders list like any other order. */
export function ManualOrderForm({ products }: { products: P[] }) {
  const router = useRouter();
  const [c, setC] = useState({ name: "", phone: "", email: "", address: "", city: "" });
  const [notes, setNotes] = useState("");
  const [rows, setRows] = useState<Row[]>([{ productId: "", quantity: "1", price: "" }]);
  const [saving, setSaving] = useState(false);

  const total = rows.reduce((s, r) => s + (Number(r.price) || 0) * (Number(r.quantity) || 0), 0);

  function setRow(i: number, patch: Partial<Row>) {
    setRows((all) => all.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }
  function pick(i: number, productId: string) {
    const p = products.find((x) => x.id === productId);
    setRow(i, { productId, price: p ? String(p.price) : "" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: c,
          notes,
          lines: rows
            .filter((r) => (r.custom ? r.customName?.trim() : r.productId))
            .map((r) => ({ productId: r.custom ? undefined : r.productId, customName: r.custom ? r.customName : undefined, quantity: Number(r.quantity) || 1, price: Number(r.price) || 0 })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.error || "יצירת ההזמנה נכשלה");
        return;
      }
      router.push(`/admin/orders/${data.order.id}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-5">
        <h2 className="mb-4 font-heading text-base font-semibold text-charcoal-900">פרטי הלקוח</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input required placeholder="שם הלקוח *" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} className={input} />
          <input required placeholder="טלפון *" dir="ltr" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} className={input} />
          <input placeholder="כתובת" value={c.address} onChange={(e) => setC({ ...c, address: e.target.value })} className={input} />
          <input placeholder="עיר" value={c.city} onChange={(e) => setC({ ...c, city: e.target.value })} className={input} />
          <input placeholder="אימייל (לא חובה)" dir="ltr" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} className={`${input} sm:col-span-2`} />
        </div>
      </div>

      <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-5">
        <h2 className="mb-4 font-heading text-base font-semibold text-charcoal-900">מוצרים</h2>
        <div className="flex flex-col gap-3">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-[1fr_5rem_7rem_2.5rem] gap-2">
              {r.custom ? (
                <input value={r.customName ?? ""} onChange={(e) => setRow(i, { customName: e.target.value })} placeholder="שם המוצר (ידני)" className={input} />
              ) : (
                <select
                  value={r.productId}
                  onChange={(e) => (e.target.value === "__custom" ? setRow(i, { custom: true, productId: "", customName: "", price: "" }) : pick(i, e.target.value))}
                  className={input}
                >
                  <option value="">בחר מוצר…</option>
                  <option value="__custom">＋ מוצר ידני (לא מהרשימה)</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
              <input type="number" min={1} value={r.quantity} onChange={(e) => setRow(i, { quantity: e.target.value })} aria-label="כמות" className={input} />
              <input type="number" min={0} value={r.price} onChange={(e) => setRow(i, { price: e.target.value })} aria-label="מחיר ליחידה" placeholder="מחיר" className={input} />
              <button
                type="button"
                onClick={() => setRows((all) => (all.length > 1 ? all.filter((_, j) => j !== i) : all))}
                aria-label="מחיקת שורה"
                className="flex h-11 items-center justify-center rounded-full text-charcoal-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => setRows((all) => [...all, { productId: "", quantity: "1", price: "" }])}
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
          >
            <Plus size={15} /> הוספת מוצר מהרשימה
          </button>
          <button
            type="button"
            onClick={() => setRows((all) => [...all, { productId: "", custom: true, customName: "", quantity: "1", price: "" }])}
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
          >
            <Plus size={15} /> הוספת מוצר ידנית
          </button>
        </div>
        <p className="mt-4 text-sm font-semibold text-charcoal-900">סה&quot;כ: ₪{total.toLocaleString("he-IL")}</p>
      </div>

      <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-5">
        <h2 className="mb-3 font-heading text-base font-semibold text-charcoal-900">הערות</h2>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="w-full rounded-[var(--radius-control)] border border-sand-300 p-3 text-sm" />
      </div>

      <Button type="submit" size="lg" disabled={saving} className="self-start">
        {saving ? "יוצר…" : "יצירת הזמנה"}
      </Button>
    </form>
  );
}
