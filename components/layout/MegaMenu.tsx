import Link from "next/link";
import Image from "next/image";
import type { Category } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { ArrowLeft } from "lucide-react";

export type MenuSection = { title: string; links: { href: string; label: string }[] };

/** Subcategories grouped by their `group` heading, followed by the category's "לפי מותג" blocks. */
export function menuSections(category: Category, childCategories: Category[] = []): MenuSection[] {
  const sections: MenuSection[] = [];
  for (const sub of category.subcategories) {
    if (sub.menuHidden) continue;
    const title = sub.group ?? "";
    let section = sections.find((s) => s.title === title);
    if (!section) sections.push((section = { title, links: [] }));
    section.links.push({ href: `/category/${category.slug}?subcategory=${sub.slug}`, label: sub.nameHe });
  }
  // Categories the admin nested under this one (e.g. hoods under dishwashers) sit right below the first
  // column's links, in the same list.
  if (childCategories.length) {
    const links = childCategories.map((c) => ({ href: `/category/${c.slug}`, label: c.nameHe }));
    if (sections.length) sections[0].links.push(...links);
    else sections.push({ title: "", links });
  }
  for (const group of category.brandGroups ?? []) {
    sections.push({
      title: group.title,
      links: group.brands.map((b) => ({ href: `/category/${category.slug}?brand=${b.slug}`, label: b.nameHe })),
    });
  }
  return sections;
}

export function MegaMenu({ category, childCategories = [], onNavigate }: { category: Category; childCategories?: Category[]; onNavigate?: () => void }) {
  return (
    <div className="absolute inset-x-0 top-full z-30 border-t border-sand-300 bg-white shadow-xl">
      <Container className="grid grid-cols-1 gap-8 py-8 md:grid-cols-[1fr_360px]">
        <div>
          <p className="mb-4 text-xs font-semibold tracking-wide text-charcoal-400">{category.nameHe}</p>
          <div className="grid max-h-[60vh] grid-cols-2 gap-x-8 gap-y-5 overflow-y-auto sm:grid-cols-3">
            {menuSections(category, childCategories).map((section) => (
              <div key={section.title} className="flex flex-col gap-2">
                {section.title && <p className="text-xs font-semibold text-brand-700">{section.title}</p>}
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onNavigate}
                    className="text-sm text-charcoal-700 transition-colors hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>
          <Link
            href={`/category/${category.slug}`}
            onClick={onNavigate}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            כל המוצרים ב{category.nameHe}
            <ArrowLeft size={15} />
          </Link>
        </div>
        <Link href={`/category/${category.slug}`} onClick={onNavigate} className="group relative hidden h-56 self-start overflow-hidden rounded-2xl md:block">
          <Image
            src={category.image}
            alt={category.nameHe}
            width={360}
            height={220}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/70 via-charcoal-950/10 to-transparent" />
          <span className="absolute bottom-4 right-4 text-sm font-semibold text-white">גלו את קולקציית {category.nameHe}</span>
        </Link>
      </Container>
    </div>
  );
}
