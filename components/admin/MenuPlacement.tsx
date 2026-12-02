"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { showError, confirmDelete, confirmAction, chooseCategoryDeleteAction } from "@/lib/alert";
import { Trash2, Pencil, Check, X, Merge } from "lucide-react";

interface Row {
  id: string;
  name: string;
  parentId: string;
  deletable: boolean;
}

/** Per category: show it in the main bar, or nest it under another category's mega menu. */
export function MenuPlacement({ categories: initial }: { categories: Row[] }) {
  const [categories, setCategories] = useState(initial);
  const toast = useToast();
  const [parents, setParents] = useState<Record<string, string>>(() => Object.fromEntries(categories.map((c) => [c.id, c.parentId])));
  const [busyId, setBusyId] = useState<string | null>(null);

  const hasChildren = (id: string) => Object.entries(parents).some(([child, parent]) => parent === id && child !== id);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  async function saveName(row: Row) {
    const name = draft.trim();
    if (!name) {
      showError("יש להזין שם");
      return;
    }
    if (name === row.name) {
      setEditingId(null);
      return;
    }
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/categories/${row.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nameHe: name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.error || "שמירת השם נכשלה");
        return;
      }
      setCategories((all) => all.map((c) => (c.id === row.id ? { ...c, name } : c)));
      setEditingId(null);
      toast.show("השם עודכן");
    } finally {
      setBusyId(null);
    }
  }

  // Two categories with the same name (created by mistake): fold this one into the other — its products move
  // there and this one is deleted.
  async function merge(row: Row, into: Row) {
    const yes = await confirmAction(
      `לאחד את "${row.name}"?`,
      `כל המוצרים של הקטגוריה הזו יועברו לקטגוריה הכפולה "${into.name}", והקטגוריה הזו תימחק.`,
      "כן, לאחד",
    );
    if (!yes) return;
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/categories/${row.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moveToCategoryId: into.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showError(data.error || "האיחוד נכשל");
        return;
      }
      setCategories((all) => all.filter((c) => c.id !== row.id));
      toast.show("הקטגוריות אוחדו");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(row: Row) {
    const confirmed = await confirmDelete(`למחוק את הקטגוריה "${row.name}"?`);
    if (!confirmed) return;
    setBusyId(row.id);
    try {
      const del = (body: object) =>
        fetch(`/api/admin/categories/${row.id}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      let res = await del({});
      let data = await res.json().catch(() => ({}));
      if (res.status === 409 && data.productCount) {
        // Products still filed under it: let the owner move them to another category or delete them too.
        const choice = await chooseCategoryDeleteAction(
          row.name,
          data.productCount,
          categories.filter((c) => c.id !== row.id).map((c) => ({ id: c.id, name: c.name })),
        );
        if (!choice) return;
        res = await del(choice);
        data = await res.json().catch(() => ({}));
      }
      if (!res.ok) {
        showError(data.error || "המחיקה נכשלה");
        return;
      }
      setCategories((all) => all.filter((c) => c.id !== row.id));
      toast.show("הקטגוריה נמחקה");
    } finally {
      setBusyId(null);
    }
  }

  async function change(id: string, parentId: string) {
    const previous = parents[id];
    setParents((p) => ({ ...p, [id]: parentId }));
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/menu", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: id, parentId: parentId || null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setParents((p) => ({ ...p, [id]: previous }));
        showError(data.error || "השמירה נכשלה");
        return;
      }
      toast.show("התפריט עודכן");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
      <table className="w-full table-fixed border-collapse text-sm">
        <thead>
          <tr className="border-b border-sand-200 bg-sand-50 text-xs text-charcoal-500">
            <th className="p-3 text-start font-medium">קטגוריה</th>
            <th className="w-64 p-3 text-start font-medium">מיקום בתפריט</th>
            <th className="w-28 p-3 text-start font-medium">פעולות</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id} className="border-b border-sand-200 last:border-none">
              <td className="p-2 font-medium text-charcoal-900">
                {editingId === c.id ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveName(c);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                      className="h-10 min-w-0 flex-1 rounded-[var(--radius-control)] border border-sand-300 px-3 text-sm"
                    />
                    <button type="button" aria-label="שמירה" onClick={() => saveName(c)} disabled={busyId === c.id} className="flex h-10 w-10 items-center justify-center rounded-full text-brand-700 hover:bg-sand-100">
                      <Check size={17} />
                    </button>
                    <button type="button" aria-label="ביטול" onClick={() => setEditingId(null)} className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-400 hover:bg-sand-100">
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 ps-1">
                    <span>{c.name}</span>
                    <button
                      type="button"
                      aria-label={`עריכת שם ${c.name}`}
                      onClick={() => {
                        setEditingId(c.id);
                        setDraft(c.name);
                      }}
                      className="rounded-full p-1.5 text-charcoal-400 hover:bg-sand-100 hover:text-brand-700"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </td>
              <td className="p-2">
                <select
                  value={parents[c.id] ?? ""}
                  disabled={busyId === c.id}
                  onChange={(e) => change(c.id, e.target.value)}
                  className="h-10 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white px-3 text-sm"
                >
                  <option value="">סרגל ראשי (קטגוריה ראשית)</option>
                  {categories
                    .filter((p) => p.id !== c.id && !parents[p.id] && !hasChildren(c.id))
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        תת-תפריט של: {p.name}
                      </option>
                    ))}
                </select>
              </td>
              <td className="p-2">
                {c.deletable ? (
                  <div className="flex items-center">
                    {(() => {
                      const twin = categories.find((o) => o.id !== c.id && o.name.trim() === c.name.trim());
                      return twin ? (
                        <button
                          type="button"
                          onClick={() => merge(c, twin)}
                          disabled={busyId === c.id}
                          aria-label={`איחוד ${c.name} עם הכפולה`}
                          title="איחוד עם הקטגוריה הכפולה"
                          className="flex h-10 w-10 items-center justify-center rounded-full text-brand-700 hover:bg-sand-100 disabled:opacity-50"
                        >
                          <Merge size={17} />
                        </button>
                      ) : null;
                    })()}
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      disabled={busyId === c.id}
                      aria-label={`מחיקת ${c.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ) : (
                  <span className="px-2 text-xs text-charcoal-400">קבועה</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
