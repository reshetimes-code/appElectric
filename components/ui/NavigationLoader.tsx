"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useGlobalLoading } from "@/lib/context/GlobalLoadingContext";

/**
 * Shows the global loading overlay from the moment an internal link is clicked (categories, menu items,
 * admin sidebar...) until the new page has actually rendered, so a slow server-rendered page never looks
 * like the click did nothing. Same-page, hash, external, download and /api links are ignored.
 */
export function NavigationLoader() {
  const { begin, end } = useGlobalLoading();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const active = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (active.current) {
      active.current = false;
      end();
    }
  };

  // The route (path or query) changed → the new page is rendered.
  useEffect(() => {
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!active.current) {
        active.current = true;
        begin();
      }
      // Safety net: never leave the overlay up if the navigation never completes.
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(stop, 15000);
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [begin, end]);

  return null;
}
