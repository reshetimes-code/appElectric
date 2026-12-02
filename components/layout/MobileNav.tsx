"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronDown, X, MessageCircle } from "lucide-react";
import { useCatalog } from "@/lib/context/CatalogContext";
import { menuSections } from "@/components/layout/MegaMenu";
import { cn } from "@/lib/utils";
import { SECONDARY_NAV_LINKS } from "@/lib/nav";
import { WHATSAPP_NUMBER } from "@/lib/siteConfig";

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories } = useCatalog();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Lock background scroll while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open || !mounted) return null;

  // Rendered via a portal straight into <body> — the header this button lives
  // in uses backdrop-blur, which (like `filter`/`transform`) creates a CSS
  // containing block for `position: fixed` descendants. Left inline, this
  // drawer's "fixed inset-0" would resolve against the header's own (much
  // shorter) box instead of the viewport, so it'd only cover the top slice of
  // the screen instead of the full height. The portal sidesteps that entirely.
  return createPortal(
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 bg-charcoal-950/50" onClick={onClose} />
      <div className="absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-sand-200 p-4">
          <span className="font-heading text-lg font-semibold text-charcoal-900">תפריט</span>
          <button onClick={onClose} aria-label="סגור תפריט" className="rounded-full p-2 hover:bg-sand-100">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 p-4">
          <ul className="flex flex-col gap-1">
            {categories.filter((c) => !c.menuParentId || !categories.some((p) => p.id === c.menuParentId)).map((cat) => (
              <li key={cat.id} className="border-b border-sand-100 last:border-none">
                <div className="flex items-center justify-between">
                  <Link href={`/category/${cat.slug}`} onClick={onClose} className="flex-1 py-3 text-[15px] font-medium text-charcoal-900">
                    {cat.nameHe}
                  </Link>
                  <button
                    onClick={() => setExpanded((prev) => (prev === cat.id ? null : cat.id))}
                    aria-expanded={expanded === cat.id}
                    aria-label={`הרחב ${cat.nameHe}`}
                    className="p-3 text-charcoal-500"
                  >
                    <ChevronDown size={18} className={cn("transition-transform", expanded === cat.id && "rotate-180")} />
                  </button>
                </div>
                {expanded === cat.id && (
                  <div className="mb-3 flex flex-col gap-3 ps-1">
                    {menuSections(cat, categories.filter((c) => c.menuParentId === cat.id)).map((section) => (
                      <div key={section.title}>
                        {section.title && <p className="mb-1.5 text-xs font-semibold text-brand-700">{section.title}</p>}
                        <ul className="grid grid-cols-2 gap-2">
                          {section.links.map((link) => (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                onClick={onClose}
                                className="block rounded-lg bg-sand-100 px-3 py-2 text-sm text-charcoal-700"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>

          <ul className="mt-4 flex flex-col gap-1">
            {SECONDARY_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={onClose} className="block py-3 text-[15px] font-medium text-charcoal-900">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("שלום, אשמח לייעוץ VIP")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="m-4 flex items-center justify-center gap-2 rounded-full bg-brand-600 py-3 text-sm font-medium text-white"
        >
          <MessageCircle size={17} />
          ייעוץ VIP בוואטסאפ
        </a>
      </div>
    </div>,
    document.body,
  );
}
