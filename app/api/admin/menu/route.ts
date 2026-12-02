import { NextResponse } from "next/server";
import { getAllCategories } from "@/lib/server/adminCategories";
import { getMenuPlacement, setMenuParent } from "@/lib/server/menuPlacement";

// Nest a category under another one in the storefront nav (or move it back to the top level).
export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as { categoryId?: string; parentId?: string | null } | null;
  if (!body?.categoryId) return NextResponse.json({ error: "חסרה קטגוריה" }, { status: 400 });
  const [categories, placement] = await Promise.all([getAllCategories(), getMenuPlacement()]);
  const category = categories.find((c) => c.id === body.categoryId);
  if (!category) return NextResponse.json({ error: "קטגוריה לא נמצאה" }, { status: 404 });

  if (body.parentId) {
    const parent = categories.find((c) => c.id === body.parentId);
    if (!parent || parent.id === category.id) return NextResponse.json({ error: "קטגוריית אב לא תקינה" }, { status: 400 });
    // One level only: the parent must be a top-level item, and a category that already has children can't be nested.
    if (placement[parent.id]) return NextResponse.json({ error: "אפשר לשייך רק לקטגוריה ראשית" }, { status: 400 });
    if (Object.values(placement).includes(category.id)) {
      return NextResponse.json({ error: "לקטגוריה הזו כבר משויכות קטגוריות אחרות — הוציאו אותן קודם" }, { status: 400 });
    }
  }
  await setMenuParent(category.id, body.parentId || null);
  return NextResponse.json({ ok: true });
}
