"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const KitchenScene = dynamic(() => import("./KitchenScene"), { ssr: false });

let supported: boolean | undefined;
function canRender3D() {
  if (supported === undefined) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gl = false;
    try {
      const c = document.createElement("canvas");
      gl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      gl = false;
    }
    supported = !reduce && gl;
  }
  return supported;
}

/** Full-bleed 3D kitchen behind the hero. Falls back to the hero photo when WebGL/motion isn't available. */
export function HeroBackdrop() {
  const hostRef = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(() => () => {}, canRender3D, () => false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {enabled && <KitchenScene active={visible} hostRef={hostRef} />}
    </div>
  );
}
