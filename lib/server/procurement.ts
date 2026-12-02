import { createPurchaseOrder, updatePurchaseOrderStatus } from "@/lib/server/purchaseOrders";
import { sendPurchaseOrderEmail } from "@/lib/server/email";
import type { PurchaseOrderItem, Supplier } from "@/lib/types";

export interface ProcurementResult {
  supplier: string;
  poNumber: string;
  emailed: boolean;
  id: string;
}

/** Creates one purchase order per supplier from already-grouped items and emails each supplier its own order. */
export async function createAndSendPurchaseOrders(opts: {
  groups: Map<string, PurchaseOrderItem[]>;
  suppliers: Map<string, Supplier>;
  deliveryAddress: string;
  notes?: string;
  customer?: { name: string; phone: string };
  origin: string;
}): Promise<ProcurementResult[]> {
  const results: ProcurementResult[] = [];
  for (const [supplierId, items] of opts.groups) {
    const supplier = opts.suppliers.get(supplierId)!;
    const po = await createPurchaseOrder({
      supplierId,
      supplierName: supplier.name,
      supplierEmail: supplier.email,
      supplierWhatsapp: supplier.whatsapp,
      items,
      deliveryAddress: opts.deliveryAddress,
      notes: opts.notes,
      customerName: opts.customer?.name,
      customerPhone: opts.customer?.phone,
    });
    const emailed = await sendPurchaseOrderEmail(po, `${opts.origin}/po/${po.id}`);
    if (emailed) await updatePurchaseOrderStatus(po.id, "sent", "email");
    results.push({ supplier: supplier.name, poNumber: po.poNumber, emailed, id: po.id });
  }
  return results;
}
