"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { MAIL_PROVIDER_LABELS, getMailProvider, setMailProvider, type MailProvider } from "@/lib/mailPreference";

/** Lets the admin change (or reset) which mailbox the "send by email" buttons open — saved per browser. */
export function MailProviderSetting() {
  const toast = useToast();
  const [value, setValue] = useState<MailProvider | "ask">("ask");

  useEffect(() => setValue(getMailProvider() ?? "ask"), []);

  function save(next: MailProvider | "ask") {
    setValue(next);
    setMailProvider(next === "ask" ? null : next);
    toast.show(next === "ask" ? "בפעם הבאה תישאלו באיזו תיבה לשלוח" : "התיבה נשמרה");
  }

  const options: [MailProvider | "ask", string][] = [
    ["ask", "לשאול אותי בכל פעם הראשונה (איפוס הבחירה)"],
    ...(Object.keys(MAIL_PROVIDER_LABELS) as MailProvider[]).map((p) => [p, MAIL_PROVIDER_LABELS[p]] as [MailProvider, string]),
  ];

  return (
    <div className="rounded-[var(--radius-card)] border border-sand-300 bg-white p-6">
      <h2 className="font-heading text-base font-semibold text-charcoal-900">תיבת מייל לשליחה</h2>
      <p className="mt-1 text-sm text-charcoal-500">
        בלחיצה על &quot;שליחה במייל&quot; (הצעות מחיר והזמנות רכש) תיפתח הודעה בתיבה שנבחרה. ההגדרה נשמרת בדפדפן הזה.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        {options.map(([key, label]) => (
          <label key={key} className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border border-sand-300 p-3 text-sm hover:bg-sand-50">
            <input type="radio" name="mail-provider" checked={value === key} onChange={() => save(key)} />
            {label}
          </label>
        ))}
      </div>
      <Button type="button" variant="secondary" className="mt-4" onClick={() => save("ask")}>
        איפוס הבחירה
      </Button>
    </div>
  );
}
