import { LayoutDashboard, Package, Truck, ClipboardList, ShoppingBag, PackageOpen, FileText, Palette, FileSpreadsheet, PackageCheck, Settings, ListTree, Images as ImageIcon, Users } from "lucide-react";

export const ADMIN_NAV = [
  { href: "/admin", label: "לוח בקרה", icon: LayoutDashboard },
  { href: "/admin/products", label: "מוצרים", icon: Package },
  { href: "/admin/bundles", label: "סטי פרימיום", icon: PackageOpen },
  { href: "/admin/projects", label: "הפרויקטים שלנו", icon: ImageIcon },
  { href: "/admin/catalogs", label: "קטלוגים", icon: FileText },
  { href: "/admin/site-content", label: "עיצוב האתר", icon: Palette },
  { href: "/admin/menu", label: "תפריט ראשי", icon: ListTree },
  { href: "/admin/suppliers", label: "ספקים", icon: Truck },
  { href: "/admin/orders", label: "הזמנות", icon: ShoppingBag },
  { href: "/admin/purchase-orders", label: "הזמנות רכש", icon: ClipboardList },
  { href: "/admin/quotes", label: "הצעת מחיר", icon: FileSpreadsheet },
  { href: "/admin/delivery-notes", label: "תעודת משלוח", icon: PackageCheck },
  { href: "/admin/users", label: "משתמשים", icon: Users },
  { href: "/admin/settings", label: "הגדרות", icon: Settings },
];

const WORKER_HREFS = new Set(["/admin/products", "/admin/bundles"]);

const ADMIN_ONLY_HREFS = new Set(["/admin/users", "/admin/settings"]);

export function navForRole(role: "admin" | "editor" | "worker") {
  if (role === "worker") return ADMIN_NAV.filter((i) => WORKER_HREFS.has(i.href));
  if (role === "editor") return ADMIN_NAV.filter((i) => !ADMIN_ONLY_HREFS.has(i.href));
  return ADMIN_NAV;
}
