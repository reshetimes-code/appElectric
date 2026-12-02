import Link from "next/link";
import Image from "next/image";
import { Plus, ImageOff, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AvailabilityBadge } from "@/components/product/AvailabilityBadge";
import { getAdminProducts, getAllProducts } from "@/lib/server/adminProducts";
import { getProductCosts } from "@/lib/server/productCosts";
import { formatPrice } from "@/lib/utils";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const rawQuery = ((await searchParams).q ?? "").trim();
  const q = rawQuery.toLowerCase();
  const adminProducts = await getAdminProducts();
  const costs = await getProductCosts();
  const allProducts = [...(await getAllProducts())]
    .filter((p) => !q || q.split(/\s+/).every((word) => [p.nameHe, p.sku, p.model, p.shortDescriptionHe].some((v) => v?.toLowerCase().includes(word))))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-charcoal-900">מוצרים</h1>
          <p className="mt-1 text-sm text-charcoal-500">{allProducts.length} מוצרים בקטלוג ({adminProducts.length} שהוספת בעצמך)</p>
        </div>
        <Button href="/admin/products/new">
          <Plus size={17} />
          הוספת מוצר חדש
        </Button>
      </div>

      <form action="/admin/products" method="get" role="search" className="relative">
        <Search size={17} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" />
        <input
          type="search"
          name="q"
          defaultValue={rawQuery}
          placeholder="חיפוש מוצר — שם, מק״ט, דגם…"
          aria-label="חיפוש מוצר"
          autoComplete="off"
          enterKeyHint="search"
          className="h-12 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white ps-10 pe-24 text-base text-charcoal-900 placeholder:text-charcoal-400 focus:border-brand-600 focus:outline-none"
        />
        <button type="submit" className="absolute end-2 top-1/2 h-8 -translate-y-1/2 rounded-lg bg-brand-600 px-3 text-sm font-medium text-white">
          חיפוש
        </button>
      </form>
      {rawQuery && (
        <p className="-mt-3 text-sm text-charcoal-500">
          {allProducts.length} תוצאות עבור &quot;{rawQuery}&quot; · <Link href="/admin/products" className="text-brand-700 hover:underline">ניקוי</Link>
        </p>
      )}

      <p className="rounded-[var(--radius-control)] bg-brand-50 p-3 text-sm text-charcoal-700">
        לכל מוצר — כולל 68 מוצרי הדמו — אפשר ללחוץ <strong>&quot;תמונות&quot;</strong> כדי להעלות תמונות אמיתיות משלכם,
        ו<strong>&quot;פרטים&quot;</strong> כדי לערוך שם, מחיר, תיאור, סיווג, מלאי וזמינות. שדות מובנים (מפרט, מידות וכו&apos;)
        נשארים כפי שהם מוגדרים במערכת.
      </p>

      <div className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
        {allProducts.map((p) => {
          const isAdminOwned = p.id.startsWith("admin-");
          return (
            <div key={p.id} className="flex flex-col gap-3 border-b border-sand-200 p-4 last:border-none sm:flex-row sm:items-center sm:gap-4">
              <div className="flex items-center gap-3 sm:contents">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                  {p.images[0] ? (
                    <Image src={p.images[0]} alt={p.nameHe} fill className="object-contain p-0.5" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-charcoal-300">
                      <ImageOff size={18} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-charcoal-900">{p.nameHe}</p>
                  <p className="text-xs text-charcoal-500">
                    {p.model || "—"} {isAdminOwned && <span className="text-brand-600">· נוסף על ידך</span>}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                {costs[p.id] ? (
                  <p className="text-xs text-charcoal-500 sm:w-24">עלות: {formatPrice(costs[p.id])}</p>
                ) : (
                  <p className="text-xs text-charcoal-300 sm:w-24">עלות: —</p>
                )}
                <AvailabilityBadge status={p.availabilityStatus} />
                <p className="text-sm font-semibold text-charcoal-900 sm:w-24 sm:text-start">{formatPrice(p.price)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:shrink-0">
                <Link href={`/product/${p.slug}`} target="_blank" className="text-sm text-brand-700 hover:underline">
                  צפייה
                </Link>
                <Link href={`/admin/products/${p.id}/images`} className="text-sm text-charcoal-600 hover:underline">
                  תמונות
                </Link>
                {!isAdminOwned && (
                  <Link href={`/admin/products/${p.id}/details`} className="text-sm text-charcoal-600 hover:underline">
                    פרטים
                  </Link>
                )}
                {isAdminOwned && (
                  <Link href={`/admin/products/${p.id}/edit`} className="text-sm text-charcoal-600 hover:underline">
                    עריכה מלאה
                  </Link>
                )}
                <DeleteProductButton id={p.id} isSeed={!isAdminOwned} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
