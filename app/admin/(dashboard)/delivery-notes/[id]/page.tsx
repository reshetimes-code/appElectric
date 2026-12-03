import { notFound } from "next/navigation";
import { getDeliveryNoteById } from "@/lib/server/deliveryNotes";
import { DeliveryNoteDocument } from "@/components/delivery/DeliveryNoteDocument";
import { DeliveryNoteActions } from "@/components/admin/DeliveryNoteActions";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { Pencil } from "lucide-react";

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
      <div className="print:hidden">
        {note.signature ? (
          <p className="text-sm text-charcoal-500">התעודה נחתמה ולכן לא ניתנת לעריכה.</p>
        ) : (
          <Button href={`/admin/delivery-notes/${note.id}/edit`} variant="secondary">
            <Pencil size={16} />
            עריכת תעודת המשלוח
          </Button>
        )}
      </div>
      <DeliveryNoteDocument note={note} />
      <DeliveryNoteActions note={{ ...note, signature: undefined }} signed={!!note.signature} unseen={note.seenByAdmin === false} />
    </div>
  );
}
