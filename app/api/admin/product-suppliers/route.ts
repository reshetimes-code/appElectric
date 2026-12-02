import { NextResponse } from "next/server";
import { setProductSupplier } from "@/lib/server/productSuppliers";
import { getSupplierById } from "@/lib/server/suppliers";
import { setProductCost } from "@/lib/server/productCosts";

// Remembers which supplier a product is bought from (used by the order procurement automation).
export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as { productId?: string; supplierId?: string | null; cost?: number } | null;
  if (!body?.productId) return NextResponse.json({ error: "חסר מוצר" }, { status: 400 });
  if (body.supplierId && !(await getSupplierById(body.supplierId))) {
    return NextResponse.json({ error: "ספק לא נמצא" }, { status: 404 });
  }
  await setProductSupplier(body.productId, body.supplierId || null);
  if (body.supplierId && typeof body.cost === "number" && Number.isFinite(body.cost) && body.cost > 0) {
    await setProductCost(body.productId, body.cost);
  }
  return NextResponse.json({ ok: true });
}
