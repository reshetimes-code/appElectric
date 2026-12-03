import type { DeliveryNoteInput } from "@/lib/server/deliveryNotes";

/** Checks and cleans a delivery note sent by the admin form. */
export function parseDeliveryNoteInput(body: DeliveryNoteInput): { input: DeliveryNoteInput } | { error: string } {
  if (!body.customerName?.trim() || !body.customerPhone?.trim()) return { error: "יש למלא שם וטלפון של הלקוח" };
  if (!Array.isArray(body.items) || body.items.length === 0) return { error: "יש להוסיף לפחות מוצר אחד" };
  for (const item of body.items) {
    if (!item.productName?.trim()) return { error: "יש למלא שם מוצר לכל פריט" };
    if (!Number.isFinite(item.price) || item.price < 0) return { error: "מחיר לא תקין" };
  }
  return {
    input: {
      customerName: body.customerName.trim(),
      customerPhone: body.customerPhone.trim(),
      customerEmail: body.customerEmail?.trim() || undefined,
      customerAddress: body.customerAddress?.trim() || undefined,
      customerCity: body.customerCity?.trim() || undefined,
      items: body.items.map((i) => ({ productName: i.productName.trim(), price: i.price, quantity: i.quantity || 1 })),
      discount: body.discount || undefined,
      deliveryDate: body.deliveryDate || undefined,
      notes: body.notes?.trim() || undefined,
    },
  };
}
