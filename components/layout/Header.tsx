"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, Heart, Scale, ShoppingBag, Search, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SearchBox } from "@/components/layout/SearchBox";
import { MegaMenu } from "@/components/layout/MegaMenu";
import { MobileNav } from "@/components/layout/MobileNav";
import { SECONDARY_NAV_LINKS } from "@/lib/nav";
import { useCatalog } from "@/lib/context/CatalogContext";
import { useCart } from "@/lib/context/CartContext";
import { useFavorites } from "@/lib/context/FavoritesContext";
import { useCompare } from "@/lib/context/CompareContext";
import { cn } from "@/lib/utils";

function IconLink({ href, count, label, children }: { href: string; count: number; label: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} className="relative flex h-10 w-10 items-center justify-center rounded-full text-charcoal-800 hover:bg-charcoal-900/5">
      {children}
      {count > 0 && (
        <span className="absolute -top-1 -end-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const cart = useCart();
  const favorites = useFavorites();
  const compare = useCompare();
  const { categories } = useCatalog();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const topCategories = categories.filter((c) => !c.menuParentId || !categories.some((p) => p.id === c.menuParentId));
  const activeCategory = topCategories.find((c) => c.id === activeMenu);

  return (
    <header className="sticky top-0 z-50" onMouseLeave={() => setActiveMenu(null)}>
      <div className="bg-charcoal-900 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-white">
        כל מוצרי החשמל לבית ולמטבח במקום אחד
      </div>

      <div className={cn("border-b bg-white/95 backdrop-blur-xl transition-shadow", scrolled ? "border-sand-300 shadow-md" : "border-sand-200")}>
        <Container className="relative flex h-16 items-center gap-1 sm:h-20 sm:gap-2">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-800 hover:bg-charcoal-900/5 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="פתח תפריט"
          >
            <Menu size={22} />
          </button>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal-800 hover:bg-charcoal-900/5"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "סגור חיפוש" : "חיפוש"}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>

          <IconLink href="/compare" count={compare.ids.length} label="השוואת מוצרים">
            <Scale size={20} />
          </IconLink>
          <IconLink href="/favorites" count={favorites.ids.length} label="מועדפים">
            <Heart size={20} />
          </IconLink>
          <IconLink href="/cart" count={cart.count} label="עגלת קניות">
            <ShoppingBag size={20} />
          </IconLink>

          {/* Logo on the physical left (the end side in RTL) on every screen size. */}
          <Link href="/" className="ms-auto shrink-0" aria-label="AppElectric — לעמוד הבית">
            <Image src="/logo.png" alt="AppElectric" width={240} height={80} className="h-11 w-auto sm:h-14" priority />
          </Link>
        </Container>

        {searchOpen && (
          <div className="border-t border-sand-200 bg-sand-50">
            <Container className="py-3">
              <div className="mx-auto max-w-xl">
                <SearchBox />
              </div>
            </Container>
          </div>
        )}

        <nav className="relative hidden border-t border-brand-600/30 bg-[#d9b56e] lg:block">
          <Container className="flex h-12 items-center gap-7 overflow-x-auto">
            {topCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onMouseEnter={() => setActiveMenu(cat.id)}
                onFocus={() => setActiveMenu(cat.id)}
                className={cn(
                  "shrink-0 whitespace-nowrap text-sm font-medium transition-colors",
                  activeMenu === cat.id ? "text-white" : "text-charcoal-950 hover:text-white",
                )}
              >
                <Link href={`/category/${cat.slug}`}>{cat.nameHe}</Link>
              </button>
            ))}
            {SECONDARY_NAV_LINKS.filter((l) => l.href === "/bundles" || l.href === "/projects").map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 whitespace-nowrap rounded-full bg-charcoal-900 px-4 py-1.5 text-sm font-semibold text-brand-200 shadow-sm transition-colors hover:bg-brand-600 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </Container>
          {activeCategory && <MegaMenu category={activeCategory} childCategories={categories.filter((c) => c.menuParentId === activeCategory.id)} onNavigate={() => setActiveMenu(null)} />}
        </nav>
      </div>

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
