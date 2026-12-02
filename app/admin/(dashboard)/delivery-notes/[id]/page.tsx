import { notFound } from "next/navigation";
import { getDeliveryNoteById } from "@/lib/server/deliveryNotes";
import { DeliveryNoteDocument } from "@/components/delivery/DeliveryNoteDocument";
import { DeliveryNoteActions } from "@/components/admin/DeliveryNoteActions";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const dynamic = "force-dynamic";

export default async function DeliveryNoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getDeliveryNoteById(id);
  if (!note) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="print:hidden">
        <Breadcrumbs items={[{ label: "תעודות משלוח", href: "/admin/delivery-notes" }, { label: note.noteNumber }]} />
      </div>
      <DeliveryNoteDocument note={note} />
      <DeliveryNoteActions note={{ ...note, signature: undefined }} signed={!!note.signature} unseen={note.seenByAdmin === false} />
    </div>
  );
}
