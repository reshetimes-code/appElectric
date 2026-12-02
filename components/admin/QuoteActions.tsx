"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Printer, MessageCircle, Mail, Link2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { composeEmail, promptQuoteEdit, showError } from "@/lib/alert";
import { formatPrice } from "@/lib/utils";
import { useGlobalLoading } from "@/lib/context/GlobalLoadingContext";
import type { Quote } from "@/lib/types";

function pdfLink(quote: Quote, download = false, origin = "") {
  return `${origin}/api/documents/quote/${quote.id}${download ? "?download=1" : ""}`;
}

// The link that gets shared (WhatsApp, email, copy): a page with the AppElectric logo preview, which also offers the PDF.
function shareLink(quote: Quote, origin = "") {
  return `${origin}/quote/${quote.id}`;
}

function message(quote: Quote, total: number, origin: string) {
  return [
    `שלום ${quote.customerName}, הצעת מחיר ${quote.quoteNumber} מ-AppElectric.`,
    `סה"כ להצעה: ${formatPrice(total)}`,
    "",
    `להצעה המלאה: ${shareLink(quote, origin)}`,
    "",
    "— AppElectric",
  ].join("\n");
}

/** Download / print / share (WhatsApp, email, link) / edit for a saved quote. */
export function QuoteActions({ quote, total }: { quote: Quote; total: number }) {
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const toast = useToast();
  const { withLoading } = useGlobalLoading();
  const digits = quote.customerPhone.replace(/\D/g, "");
  const intl = digits.startsWith("0") ? `972${digits.slice(1)}` : digits;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareLink(quote, window.location.origin));
      toast.show("הקישור להצעת המחיר הועתק");
    } catch {
      toast.show("העתקה נכשלה — נסו שוב");
    }
  }

  async function edit() {
    const values = await promptQuoteEdit({ items: quote.items, discount: quote.discount, validUntil: quote.validUntil, notes: quote.notes });
    if (!values) return;
    const res = await withLoading(() =>
      fetch(`/api/admin/quotes/${quote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      }),
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      showError(data.error || "שמירת השינויים נכשלה");
      return;
    }
    toast.show("ההצעה עודכנה");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <a
        href={pdfLink(quote, true, origin)}
        download
        className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700"
      >
        <Download size={17} />
        הורדת PDF למחשב
      </a>
      <a
        href={`https://wa.me/${intl}?text=${encodeURIComponent(message(quote, total, origin))}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] bg-charcoal-900 px-5 text-sm font-medium text-white hover:bg-brand-700"
      >
        <MessageCircle size={17} />
        שליחה ב-WhatsApp
      </a>
      <Button type="button" variant="secondary" onClick={() => composeEmail(quote.customerEmail ?? "", `הצעת מחיר ${quote.quoteNumber} — AppElectric`, message(quote, total, origin))}>
        <Mail size={17} />
        שליחה במייל
      </Button>
      <Button type="button" variant="secondary" onClick={copyLink}>
        <Link2 size={17} />
        העתקת קישור
      </Button>
      <Button type="button" variant="secondary" onClick={edit}>
        <Pencil size={17} />
        עריכת הצעה
      </Button>
      <Button type="button" variant="secondary" onClick={() => window.print()}>
        <Printer size={17} />
        הדפסה
      </Button>
    </div>
  );
}
