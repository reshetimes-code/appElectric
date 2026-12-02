import { NextResponse } from "next/server";
import { deleteAdminCategory, getAdminCategories, getAllCategories } from "@/lib/server/adminCategories";
import { deleteAnyProduct, getAllProducts, updateProductDetails } from "@/lib/server/adminProducts";
import { getMenuPlacement, setMenuParent } from "@/lib/server/menuPlacement";
import { setCategoryName } from "@/lib/server/categoryNames";

// Rename any category (fixed or admin-created) — only the display name changes, the link/slug stays.
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => null)) as { nameHe?: string } | null;
  const nameHe = body?.nameHe?.trim() ?? "";
  if (!nameHe) return NextResponse.json({ error: "יש להזין שם" }, { status: 400 });
  if (nameHe.length > 60) return NextResponse.json({ error: "השם ארוך מדי" }, { status: 400 });
  const categories = await getAllCategories();
  if (!categories.some((c) => c.id === id)) return NextResponse.json({ error: "קטגוריה לא נמצאה" }, { status: 404 });
  await setCategoryName(id, nameHe);
  return NextResponse.json({ ok: true });
}

// Deletes an admin-created category. While products are filed under it the caller must say what to do with
// them: `moveToCategoryId` (move them there) or `deleteProducts: true` (delete them too). Otherwise 409 + count.
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { moveToCategoryId?: string; deleteProducts?: boolean };
  const admin = await getAdminCategories();
  if (!admin.some((c) => c.id === id)) {
    return NextResponse.json({ error: "אפשר למחוק רק קטגוריות שנוצרו בניהול" }, { status: 400 });
  }
  const [products, placement, categories] = await Promise.all([getAllProducts(), getMenuPlacement(), getAllCategories()]);
  if (Object.values(placement).includes(id)) {
    return NextResponse.json({ error: "יש קטגוריות ששויכו לתת-תפריט שלה — הוציאו אותן קודם" }, { status: 409 });
  }
  const inCategory = products.filter((p) => p.categoryId === id);
  if (inCategory.length > 0) {
    if (body.moveToCategoryId) {
      const target = categories.find((c) => c.id === body.moveToCategoryId);
      if (!target || target.id === id) return NextResponse.json({ error: "קטגוריית יעד לא תקינה" }, { status: 400 });
      const fallbackSubcategoryId = target.subcategories[0]?.id;
      if (!fallbackSubcategoryId) return NextResponse.json({ error: "לקטגוריית היעד אין תת-קטגוריה" }, { status: 400 });
      const source = categories.find((c) => c.id === id);
      for (const p of inCategory) {
        // Keep the product's sub-type when the target has one with the same name; otherwise use the target's first.
        const sourceSub = source?.subcategories.find((s) => s.id === p.subcategoryId);
        const subcategoryId = target.subcategories.find((s) => s.nameHe.trim() === sourceSub?.nameHe.trim())?.id ?? fallbackSubcategoryId;
        await updateProductDetails(p.id, {
          nameHe: p.nameHe,
          model: p.model,
          shortDescriptionHe: p.shortDescriptionHe,
          descriptionHe: p.descriptionHe,
          brandId: p.brandId,
          categoryId: target.id,
          subcategoryId,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          stockQuantity: p.stockQuantity ?? 0,
          availabilityStatus: p.availabilityStatus,
          warrantyText: p.warrantyText,
          screenSizeInch: p.screenSizeInch,
        });
      }
    } else if (body.deleteProducts) {
      for (const p of inCategory) await deleteAnyProduct(p.id);
    } else {
      return NextResponse.json({ error: `יש ${inCategory.length} מוצרים בקטגוריה הזו`, productCount: inCategory.length }, { status: 409 });
    }
  }
  await deleteAdminCategory(id);
  await setMenuParent(id, null);
  return NextResponse.json({ ok: true });
}
