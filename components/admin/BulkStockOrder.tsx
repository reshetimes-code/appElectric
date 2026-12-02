"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Send, X, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { showError, promptCost } from "@/lib/alert";

interface SupplierOption {
  id: string;
  name: string;
  email: string;
}
interface ProductOption {
  id: string;
  name: string;
  category: string;
  supplierId: string;
  cost: number;
}
interface Result {
  supplier: string;
  poNumber: string;
  emailed: boolean;
  id: string;
}

const ADDRESS_KEY = "appelectric_stock_address";
const inputClass = "h-10 rounded-[var(--radius-control)] border border-sand-300 bg-white px-3 text-sm";

/** One-shot restock of the shop's own stock: pick products + quantities, each goes to its own supplier
 * (remembered per product), and one click creates and emails a purchase order per supplier. */
export function BulkStockOrder({ suppliers, products }: { suppliers: SupplierOption[]; products: ProductOption[] }) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [assignment, setAssignment] = useState<Record<string, string>>(() => Object.fromEntries(products.map((p) => [p.id, p.supplierId])));
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);

  useEffect(() => {
    try {
      setAddress(localStorage.getItem(ADDRESS_KEY) ?? "");
    } catch {
      // storage blocked — the field simply starts empty
    }
  }, []);

  const supplierById = new Map(suppliers.map((s) => [s.id, s]));
  const byId = new Map(products.map((p) => [p.id, p]));
  const selected = Object.keys(qty).filter((id) => byId.has(id));
  const allAssigned = selected.length > 0 && selected.every((id) => assignment[id]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => !(p.id in qty) && `${p.name} ${p.category}`.toLowerCase().includes(q)).slice(0, 8);
  }, [query, products, qty]);

  const [costs, setCosts] = useState<Record<string, number>>(() => Object.fromEntries(products.map((p) => [p.id, p.cost])));

  async function assign(productId: string, supplierId: string) {
    let cost: number | undefined;
    if (supplierId) {
      const entered = await promptCost(byId.get(productId)?.name ?? "", costs[productId]);
      if (entered === null) return; // cancelled — keep the previous choice
      cost = entered;
      setCosts((c) => ({ ...c, [productId]: entered }));
    }
    setAssignment((a) => ({ ...a, [productId]: supplierId }));
    const res = await fetch("/api/admin/product-suppliers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, supplierId: supplierId || null, cost }),
    });
    if (!res.ok) showError("שמירת השיוך נכשלה");
  }

  // Preview of the supplier funnel.
  const funnel = new Map<string, string[]>();
  for (const id of selected) {
    const sid = assignment[id];
    if (!sid) continue;
    funnel.set(sid, [...(funnel.get(sid) ?? []), `${byId.get(id)!.name} ×${qty[id]}`]);
  }

  async function send() {
    setBusy(true);
    try {
      try {
        localStorage.setItem(ADDRESS_KEY, address);
      } catch {
        // ignore
      }
      const res = await fetch("/api/admin/purchase-orders/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: selected.map((id) => ({ productId: id, quantity: qty[id] })),
          deliveryAddress: address,
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.error || "היצירה נכשלה");
        return;
      }
      setResults(data.results);
      setQty({});
      toast.show("הזמנות הרכש נוצרו");
    } finally {
      setBusy(false);
    }
  }

  if (results) {
    return (
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
        <h2 className="font-heading text-lg font-semibold text-charcoal-900">הזמנות הרכש נוצרו</h2>
        <ul className="flex flex-col gap-1 text-sm">
          {results.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/purchase-orders/${r.id}`} className="text-brand-700 underline">
                {r.poNumber}
              </Link>{" "}
              — {r.supplier} ({r.emailed ? "נשלחה במייל" : "המייל לא נשלח — אפשר לשלוח ידנית מדף ההזמנה"})
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={() => setResults(null)} className="self-start">
          רכש מרוכז נוסף
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
      <div className="relative">
        <label className="mb-1 block text-sm text-charcoal-600">הוספת מוצר להזמנה</label>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-charcoal-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="חיפוש לפי שם מוצר או קטגוריה…" className={`${inputClass} w-full ps-9`} />
        </div>
        {matches.length > 0 && (
          <ul className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-sand-300 bg-white shadow-lg">
            {matches.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-start text-sm hover:bg-sand-50"
                  onClick={() => {
                    setQty((q) => ({ ...q, [p.id]: 1 }));
                    setQuery("");
                  }}
                >
                  <span>{p.name}</span>
                  <span className="text-xs text-charcoal-400">{p.category}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected.length === 0 ? (
        <p className="rounded-lg border border-dashed border-sand-300 p-5 text-center text-sm text-charcoal-500">עדיין לא נבחרו מוצרים.</p>
      ) : (
        <div className="flex flex-col divide-y divide-sand-200">
          {selected.map((id) => (
            <div key={id} className="flex flex-wrap items-center gap-3 py-3">
              <p className="min-w-0 flex-1 text-sm font-medium text-charcoal-900">
                {byId.get(id)!.name}
                {costs[id] > 0 && <span className="ms-2 text-xs font-normal text-charcoal-500">עלות: ₪{costs[id]}</span>}
              </p>
              <input
                type="number"
                min={1}
                value={qty[id]}
                onChange={(e) => setQty((q) => ({ ...q, [id]: Math.max(1, Math.floor(Number(e.target.value)) || 1) }))}
                aria-label="כמות"
                className={`${inputClass} w-20`}
              />
              <select value={assignment[id] ?? ""} onChange={(e) => assign(id, e.target.value)} className={inputClass}>
                <option value="">בחרו ספק…</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                aria-label="הסרה"
                onClick={() =>
                  setQty((q) => {
                    const next = { ...q };
                    delete next[id];
                    return next;
                  })
                }
                className="text-charcoal-400 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      )}

      {funnel.size > 0 && (
        <div className="rounded-lg bg-sand-50 p-3 text-xs text-charcoal-600">
          <p className="mb-1 font-semibold text-charcoal-900">משפך השליחה ({funnel.size} ספקים):</p>
          {[...funnel].map(([sid, list]) => (
            <p key={sid}>
              {supplierById.get(sid)?.name} ({supplierById.get(sid)?.email}): {list.join(", ")}
            </p>
          ))}
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm text-charcoal-600">כתובת להספקה *</label>
        <input value={address} onChange={(e) => setAddress(e.target.value)} className={`${inputClass} w-full`} />
      </div>
      <div>
        <label className="mb-1 block text-sm text-charcoal-600">הערות (אופציונלי)</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="w-full rounded-[var(--radius-control)] border border-sand-300 p-3 text-sm" />
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={send} disabled={!allAssigned || !address.trim() || busy}>
          <Send size={16} />
          {busy ? "שולח…" : "צור ושלח לכל הספקים"}
        </Button>
        {selected.length > 0 && !allAssigned && <span className="text-xs text-charcoal-400">יש לשייך ספק לכל המוצרים</span>}
      </div>
    </div>
  );
}
