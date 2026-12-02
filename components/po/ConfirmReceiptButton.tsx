"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

/** Supplier-facing "קיבלתי את ההזמנה" — marks the purchase order confirmed and notifies the shop owner by email. */
export function ConfirmReceiptButton({ id, confirmedAt }: { id: string; confirmedAt?: string }) {
  const [done, setDone] = useState(Boolean(confirmedAt));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/po/${id}/confirm`, { method: "POST" });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError("האישור נכשל — נסו שוב");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p className="flex items-center justify-center gap-2 rounded-[var(--radius-card)] border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800">
        <CheckCircle2 size={18} />
        תודה! נשלחה אלינו תשובה: ההזמנה התקבלה והיא בטיפול. ההזמנה תישלח ללקוח לפי הפרטים לתיאום ההספקה.
      </p>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <Button onClick={confirm} disabled={busy} size="lg">
        <CheckCircle2 size={18} />
        {busy ? "שולח…" : "קיבלתי את ההזמנה — היא בטיפול"}
      </Button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
