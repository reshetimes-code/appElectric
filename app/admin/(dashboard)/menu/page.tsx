import { getAllCategories } from "@/lib/server/adminCategories";
import { MenuPlacement } from "@/components/admin/MenuPlacement";

export default async function AdminMenuPage() {
  const categories = await getAllCategories();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900">תפריט ראשי</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          בחרו לכל קטגוריה אם תופיע בסרגל הראשי, או תשובץ בתת-תפריט של קטגוריה אחרת (למשל קולטי אדים מתחת למדיחי כלים).
        </p>
      </div>
      <MenuPlacement categories={categories.map((c) => ({ id: c.id, name: c.nameHe, parentId: c.menuParentId ?? "", deletable: c.id.startsWith("admin-cat-") }))} />
    </div>
  );
}
