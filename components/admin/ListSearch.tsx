"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
const looksLikePhone = (t: string) => /^[\d\-+()]+$/.test(t) && t.replace(/\D/g, "").length >= 3;

/** A phone can be saved as 0501234567 or 972501234567 and typed with dashes: compare digits only, both forms. */
function digitForms(field: string): string[] {
  const d = field.replace(/\D/g, "");
  if (!d) return [];
  return d.startsWith("972") ? [d, `0${d.slice(3)}`] : [d];
}

function matches(haystack: string, query: string): boolean {
  const fields = haystack.split("|").map(norm);
  return norm(query)
    .split(" ")
    .every((token) => {
      if (fields.some((f) => f.includes(token))) return true;
      if (!looksLikePhone(token)) return false;
      const digits = token.replace(/\D/g, "");
      return fields.some((f) => digitForms(f).some((d) => d.includes(digits)));
    });
}

/**
 * Search box for an admin list page. Put it between the page header and the list, inside the same wrapper:
 * it hides every row (an element with a data-search attribute, see lib/adminSearch.ts) in that wrapper that
 * does not match all the words typed. Rows are filtered in the browser, so results appear as you type.
 */
export function ListSearch({ placeholder = "חיפוש…" }: { placeholder?: string }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState<number | null>(null);

  const apply = useCallback((q: string) => {
    const scope = anchor.current?.parentElement;
    if (!scope) return;
    const rows = scope.querySelectorAll<HTMLElement>("[data-search]");
    let visible = 0;
    rows.forEach((row) => {
      const ok = !norm(q) || matches(row.dataset.search ?? "", q);
      row.style.display = ok ? "" : "none";
      if (ok) visible++;
    });
    setShown(norm(q) ? visible : null);
  }, []);

  useEffect(() => {
    apply(query);
    // Rows can be added or removed while a search is active (e.g. after a delete): filter them too.
    const scope = anchor.current?.parentElement;
    if (!scope) return;
    const observer = new MutationObserver(() => apply(query));
    observer.observe(scope, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [query, apply]);

  return (
    <div ref={anchor} role="search" className="print:hidden">
      <div className="relative">
        <Search size={17} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          className="h-12 w-full rounded-[var(--radius-control)] border border-sand-300 bg-white ps-10 pe-10 text-base text-charcoal-900 placeholder:text-charcoal-400 focus:border-brand-600 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="ניקוי החיפוש"
            className="absolute end-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-charcoal-500 hover:bg-sand-100"
          >
            <X size={16} />
          </button>
        )}
      </div>
      {shown === 0 && (
        <p className="mt-3 rounded-[var(--radius-card)] border border-dashed border-sand-300 p-6 text-center text-sm text-charcoal-500">
          לא נמצאו תוצאות עבור &quot;{query.trim()}&quot;
        </p>
      )}
      {shown !== null && shown > 0 && <p className="mt-2 text-xs text-charcoal-500">{shown} תוצאות</p>}
    </div>
  );
}
