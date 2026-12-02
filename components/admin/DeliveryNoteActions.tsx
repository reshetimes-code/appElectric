"use client";

import { useEffect } from "react";
import { Download, Printer, MessageCircle, Mail, Link2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { composeEmail } from "@/lib/alert";
import { toWhatsappNumber } from "@/lib/utils";
import type { DeliveryNote } from "@/lib/types";

/** Share (WhatsApp or email, the admin's choice) / link / PDF / print for a delivery note. */
export function DeliveryNoteActions({ note, signed, unseen }: { note: DeliveryNote; signed: boolean; unseen: boolean }) {
  const toast = useToast();

  // Opening a freshly signed note clears it from the bell.
  useEffect(() => {
    if (unseen) fetch(`/api/admin/delivery-notes/${note.id}`, { method: "PATCH" }).catch(() => {});
  }, [note.id, unseen]);

  const link = () => `${window.location.origin}/delivery/${note.id}`;
  const message = () =>
    [
      `שלום ${note.customerName}, תעודת משלוח ${note.noteNumber} מ-AppElectric.`,
      "",
      `${signed ? "לצפייה בתעודה החתומה" : "לצפייה בתעודה ולחתימה"}: ${link()}`,
      "",
      "— AppElectric",
    ].join("\n");

  function sendWhatsapp() {
    const url = `https://wa.me/${toWhatsappNumber(note.customerPhone)}?text=${encodeURIComponent(message())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link());
      toast.show("הקישור לתעודת המשלוח הועתק");
    } catch {
      toast.show("העתקה נכשלה — נסו שוב");
    }
  }

  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <Button type="button" onClick={sendWhatsapp}>
        <MessageCircle size={17} />
        שליחה ב-WhatsApp
      </Button>
      <Button type="button" variant="secondary" onClick={() => composeEmail(note.customerEmail ?? "", `תעודת משלוח ${note.noteNumber} — AppElectric`, message())}>
        <Mail size={17} />
        שליחה במייל
      </Button>
      <Button type="button" variant="secondary" onClick={copyLink}>
        <Link2 size={17} />
        העתקת קישור
      </Button>
      <a
        href={`/api/documents/delivery/${note.id}?download=1`}
        className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-sand-300 bg-white px-5 text-sm font-medium text-charcoal-900"
      >
        <Download size={17} />
        הורדת PDF
      </a>
      <Button type="button" variant="secondary" onClick={() => window.print()}>
        <Printer size={17} />
        הדפסה
      </Button>
    </div>
  );
}
