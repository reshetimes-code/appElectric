"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, KeyRound, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";
import { showError, showSuccess, confirmDelete } from "@/lib/alert";
import type { PublicUser, UserRole } from "@/lib/server/adminUsers";

const ROLE_LABEL: Record<UserRole, string> = { admin: "סופר אדמין", editor: "עורך", worker: "עובד" };
const field = "h-11 w-full rounded-[var(--radius-control)] border border-sand-300 px-3 text-sm";

async function call(method: string, body: unknown) {
  const res = await fetch("/api/admin/users", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "הפעולה נכשלה");
  return data;
}

export function UsersManager({ initial }: { initial: PublicUser[] }) {
  const router = useRouter();
  const [users, setUsers] = useState(initial);
  const [form, setForm] = useState({ username: "", name: "", password: "", role: "editor" as UserRole });
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { user } = await call("POST", form);
      setUsers((all) => [...all, user]);
      setForm({ username: "", name: "", password: "", role: "editor" });
      showSuccess("המשתמש נוצר");
      router.refresh();
    } catch (err) {
      showError(err instanceof Error ? err.message : "הפעולה נכשלה");
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(u: PublicUser, role: UserRole) {
    try {
      await call("PUT", { id: u.id, role });
      setUsers((all) => all.map((x) => (x.id === u.id ? { ...x, role } : x)));
    } catch (err) {
      showError(err instanceof Error ? err.message : "הפעולה נכשלה");
    }
  }

  async function resetPassword(u: PublicUser) {
    const password = window.prompt(`סיסמה חדשה עבור ${u.username} (לפחות 6 תווים):`);
    if (!password) return;
    try {
      await call("PUT", { id: u.id, password });
      showSuccess("הסיסמה עודכנה");
    } catch (err) {
      showError(err instanceof Error ? err.message : "הפעולה נכשלה");
    }
  }

  async function remove(u: PublicUser) {
    if (!(await confirmDelete(`למחוק את המשתמש ${u.username}?`))) return;
    try {
      await call("DELETE", { id: u.id });
      setUsers((all) => all.filter((x) => x.id !== u.id));
    } catch (err) {
      showError(err instanceof Error ? err.message : "הפעולה נכשלה");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={add} className="grid grid-cols-1 gap-3 rounded-[var(--radius-card)] border border-sand-300 bg-white p-5 sm:grid-cols-2">
        <h2 className="font-heading text-base font-semibold text-charcoal-900 sm:col-span-2">הוספת משתמש</h2>
        <input required placeholder="שם משתמש (באנגלית)" dir="ltr" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={field} />
        <input placeholder="שם להצגה" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
        <input required type="password" placeholder="סיסמה (לפחות 6 תווים)" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={field} />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className={field}>
          {(Object.keys(ROLE_LABEL) as UserRole[]).map((r) => (
            <option key={r} value={r}>{ROLE_LABEL[r]}</option>
          ))}
        </select>
        <Button type="submit" disabled={busy} className="self-start">
          <UserPlus size={17} />
          {busy ? "יוצר…" : "הוספה"}
        </Button>
      </form>

      <ListSearch placeholder="חיפוש משתמש — שם, שם משתמש, תפקיד…" />

      <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
        {users.length === 0 ? (
          <p className="p-5 text-sm text-charcoal-500">עדיין לא נוצרו משתמשים. הכניסה הקיימת עם סיסמת הבעלים ממשיכה לעבוד.</p>
        ) : (
          users.map((u) => (
            <div key={u.id} data-search={searchText(u.name, u.username, ROLE_LABEL[u.role])} className="flex flex-wrap items-center gap-3 border-b border-sand-200 p-4 last:border-none">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-charcoal-900">{u.name}</p>
                <p dir="ltr" className="text-start text-xs text-charcoal-500">{u.username}</p>
              </div>
              <select value={u.role} onChange={(e) => changeRole(u, e.target.value as UserRole)} className="h-10 rounded-[var(--radius-control)] border border-sand-300 px-2 text-sm">
                {(Object.keys(ROLE_LABEL) as UserRole[]).map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                ))}
              </select>
              <button type="button" onClick={() => resetPassword(u)} aria-label="איפוס סיסמה" title="איפוס סיסמה" className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-500 hover:bg-sand-100">
                <KeyRound size={17} />
              </button>
              <button type="button" onClick={() => remove(u)} aria-label="מחיקת משתמש" className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-400 hover:bg-red-50 hover:text-red-600">
                <Trash2 size={17} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
