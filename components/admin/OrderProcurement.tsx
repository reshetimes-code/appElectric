"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { useLoadedRefresh } from "@/lib/hooks/useLoadedRefresh";
import { showError, promptCost } from "@/lib/alert";

interface Line {
  productId: string;
  name: string;
  quantity: number;
  supplierId: string;
  cost: number;
}
interface SupplierOption {
  id: string;
  name: string;
  email: string;
}
interface CreatedPo {
  id: string;
  poNumber: string;
  supplierName: string;
  status: string;
}

/** Procurement automation for a customer order: assign each product to its supplier once (remembered for
 * next time), then one click creates a purchase order per supplier and emails each supplier its own order. */
export function OrderProcurement({
  orderId,
  lines,
  suppliers,
  sentAt,
  createdPos,
}: {
  orderId: string;
  lines: Line[];
  suppliers: SupplierOption[];
  sentAt?: string;
  createdPos: CreatedPo[];
}) {
  const toast = useToast();
  const refresh = useLoadedRefresh();
  const [assignment, setAssignment] = useState<Record<string, string>>(() => Object.fromEntries(lines.map((l) => [l.productId, l.supplierId])));
  const [busy, setBusy] = useState(false);
  const supplierById = new Map(suppliers.map((s) => [s.id, s]));
  const allAssigned = lines.length > 0 && lines.every((l) => assignment[l.productId]);

  const [costs, setCosts] = useState<Record<string, number>>(() => Object.fromEntries(lines.map((l) => [l.productId, l.cost])));

  async function assign(productId: string, supplierId: string, name: string) {
    let cost: number | undefined;
    if (supplierId) {
      const entered = await promptCost(name, costs[productId]);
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

  async function send() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/procurement`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.error || "השליחה נכשלה");
        return;
      }
      const failed = (data.results as { supplier: string; emailed: boolean }[]).filter((r) => !r.emailed);
      toast.show(failed.length ? `נוצרו הזמנות רכש, אך המייל לא נשלח אל: ${failed.map((f) => f.supplier).join(", ")}` : "הזמנות הרכש נשלחו לספקים במייל");
      refresh();
    } finally {
      setBusy(false);
    }
  }

  // Preview of how the products will be split between suppliers.
  const groups = new Map<string, Line[]>();
  for (const l of lines) {
    const sid = assignment[l.productId];
    if (!sid) continue;
    groups.set(sid, [...(groups.get(sid) ?? []), l]);
  }

  return (
    <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
      <h2 className="mb-1 font-heading text-sm font-semibold text-charcoal-900">אוטומציית רכש</h2>
      <p className="mb-4 text-xs text-charcoal-500">
        כל מוצר מופנה לספק שלו, ולכל ספק נשלחת הזמנת רכש נפרדת למייל שלו. השיוך נשמר, כך שבהזמנות הבאות הוא יתמלא לבד.
      </p>

      {sentAt ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-medium text-green-700">
            <CheckCircle2 size={17} />
            הזמנות הרכש נוצרו ונשלחו ב-{new Date(sentAt).toLocaleString("he-IL")}
          </p>
          <ul className="flex flex-col gap-1 text-sm">
            {createdPos.map((po) => (
              <li key={po.id}>
                <Link href={`/admin/purchase-orders/${po.id}`} className="text-brand-700 underline">
                  {po.poNumber}
                </Link>{" "}
                — {po.supplierName} ({po.status === "sent" ? "נשלחה במייל" : "המייל לא נשלח — אפשר לשלוח ידנית מהדף שלה"})
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {suppliers.length === 0 && (
            <p className="mb-3 flex items-center gap-2 text-sm text-amber-700">
              <AlertTriangle size={16} />
              עדיין לא הוגדרו ספקים. <Link href="/admin/suppliers" className="underline">הוספת ספק</Link>
            </p>
          )}
          <div className="overflow-x-auto rounded-[var(--radius-control)] border border-sand-200">
            <table className="w-full min-w-[34rem] table-fixed border-collapse text-sm">
              <colgroup>
                <col />
                <col className="w-16" />
                <col className="w-24" />
                <col className="w-52" />
              </colgroup>
              <thead>
                <tr className="border-b border-sand-200 bg-sand-50 text-xs text-charcoal-500">
                  <th className="p-3 text-start font-medium">מוצר</th>
                  <th className="p-3 text-start font-medium">כמות</th>
                  <th className="p-3 text-start font-medium">עלות</th>
                  <th className="p-3 text-start font-medium">ספק</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.productId} className="border-b border-sand-200 last:border-none">
                    <td className="p-3 font-medium text-charcoal-900">
                      <span className="line-clamp-2" title={l.name}>{l.name}</span>
                    </td>
                    <td className="p-3 text-charcoal-700">{l.quantity}</td>
                    <td className="p-3 text-charcoal-700">{costs[l.productId] > 0 ? `₪${costs[l.productId]}` : "—"}</td>
                    <td className="p-2">
                      <select
                        value={assignment[l.productId] ?? ""}
                        onChange={(e) => assign(l.productId, e.target.value, l.name)}
                        className="h-10 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white px-3 text-sm"
                      >
                        <option value="">בחרו ספק…</option>
                        {suppliers.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {groups.size > 0 && (
            <div className="mt-4 rounded-lg bg-sand-50 p-3 text-xs text-charcoal-600">
              <p className="mb-1 font-semibold text-charcoal-900">משפך השליחה:</p>
              {[...groups].map(([sid, ls]) => (
                <p key={sid}>
                  {supplierById.get(sid)?.name} ({supplierById.get(sid)?.email}): {ls.map((l) => `${l.name} ×${l.quantity}`).join(", ")}
                </p>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-center gap-3">
            <Button onClick={send} disabled={!allAssigned || busy}>
              <Send size={16} />
              {busy ? "שולח…" : "צור ושלח הזמנות רכש לספקים"}
            </Button>
            {!allAssigned && <span className="text-xs text-charcoal-400">יש לשייך ספק לכל המוצרים</span>}
          </div>
        </>
      )}
    </div>
  );
}
