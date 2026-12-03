import { notFound, redirect } from "next/navigation";
import { getDeliveryNoteById } from "@/lib/server/deliveryNotes";
import { getAllProducts } from "@/lib/server/adminProducts";
import { QuoteForm } from "@/components/admin/QuoteForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const dynamic = "force-dynamic";

export default async function EditDeliveryNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getDeliveryNoteById(id);
  if (!note) notFound();
  if (note.signature) redirect(`/admin/delivery-notes/${note.id}`);
  const productNames = (await getAllProducts()).map((p) => p.nameHe);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Breadcrumbs items={[{ label: "תעודות משלוח", href: "/admin/delivery-notes" }, { label: note.noteNumber, href: `/admin/delivery-notes/${note.id}` }, { label: "עריכה" }]} />
      <h1 className="font-heading text-2xl font-semibold text-charcoal-900">עריכת תעודת משלוח {note.noteNumber}</h1>
      <QuoteForm productNames={productNames} kind="delivery" note={note} />
    </div>
  );
}
