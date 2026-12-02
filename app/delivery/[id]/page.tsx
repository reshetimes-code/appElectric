import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { getDeliveryNoteById } from "@/lib/server/deliveryNotes";
import { DeliveryNoteDocument } from "@/components/delivery/DeliveryNoteDocument";
import { SignaturePad } from "@/components/delivery/SignaturePad";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const note = await getDeliveryNoteById(id);
  const title = note ? `תעודת משלוח ${note.noteNumber} — AppElectric` : "תעודת משלוח — AppElectric";
  return {
    title,
    robots: { index: false, follow: false },
    openGraph: { type: "website", siteName: "AppElectric", title, images: [{ url: "/quote-og.png", width: 1200, height: 630, alt: "AppElectric" }] },
  };
}

/** Public delivery note: the customer views it and signs. The long random id is the access key. */
export default async function DeliveryNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getDeliveryNoteById(id);
  if (!note) notFound();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
      <DeliveryNoteDocument note={note} />
      {note.signature ? (
        <a
          href={`/api/documents/delivery/${note.id}?download=1`}
          className="inline-flex h-11 items-center gap-2 self-start rounded-[var(--radius-control)] bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700 print:hidden"
        >
          <Download size={17} />
          הורדת התעודה החתומה (PDF)
        </a>
      ) : (
        <SignaturePad noteId={note.id} defaultName={note.customerName} />
      )}
    </div>
  );
}
