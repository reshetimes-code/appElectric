import { UsersManager } from "@/components/admin/UsersManager";
import { listUsers } from "@/lib/server/adminUsers";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await listUsers();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900">משתמשים</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          סופר אדמין — גישה מלאה כולל משתמשים והגדרות. עורך — כל הניהול חוץ ממשתמשים והגדרות. עובד — מוצרים וסטי פרימיום בלבד.
          סיסמת הבעלים הקיימת ממשיכה לעבוד (כניסה בלי שם משתמש).
        </p>
      </div>
      <UsersManager initial={users} />
    </div>
  );
}
