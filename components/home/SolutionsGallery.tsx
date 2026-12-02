import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft } from "lucide-react";
import { getAllCategories } from "@/lib/server/adminCategories";
import { getSiteContent } from "@/lib/server/siteContent";
import { siteImage } from "@/lib/siteContent";

/**
 * "הפתרונות שלנו" — a row of tall category photos. On wide screens the row behaves like an accordion:
 * hovering a card widens it (and the others give way) while its photo stays anchored on one side, so the
 * picture appears to "pull open" towards the left. Photos get a warm, earthy tint; each one can be replaced
 * from /admin/site-content (תמונות קטגוריות).
 */
export async function SolutionsGallery() {
  const [categories, content] = await Promise.all([getAllCategories(), getSiteContent()]);

  return (
    <section className="bg-white py-14 sm:py-20">
      {/* Wider than the normal page container so the photos are as large as possible on desktop. */}
      <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-8 px-4 sm:gap-12 sm:px-8 xl:px-10">
        <h2 className="font-heading text-4xl font-bold text-charcoal-950 sm:text-6xl">הפתרונות שלנו</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-6">
          {categories.map((cat) => (
            <li key={cat.id} className="min-w-0">
              <Link href={`/category/${cat.slug}`} className="group flex h-full flex-col">
                <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-sand-100">
                  <Image
                    src={siteImage(content, `category:${cat.id}`, cat.image)}
                    alt={cat.nameHe}
                    fill
                    quality={95}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                    className="object-cover transition-[filter,transform] duration-700 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-[#3b2512]/35 via-transparent to-transparent mix-blend-multiply transition-opacity duration-700 group-hover:opacity-40"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-charcoal-900">
                  <span className="font-heading text-base font-semibold sm:text-lg">{cat.nameHe}</span>
                  <ArrowUpLeft size={18} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:-translate-x-0.5" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
