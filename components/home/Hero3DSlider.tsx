"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCatalog } from "@/lib/context/CatalogContext";

/** 3D coverflow carousel of the store departments: drag, swipe, arrows, autoplay, cursor parallax. */
export function Hero3DSlider() {
  const { categories } = useCatalog();
  const n = categories.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const go = useCallback((delta: number) => setActive((a) => (n ? (a + delta + n) % n : 0)), [n]);

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 3800);
    return () => clearInterval(t);
  }, [paused, n, go]);

  if (!n) return null;

  const onParallax = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    stage.current.style.transform = `rotateX(${6 - y * 8}deg) rotateY(${x * 10}deg)`;
  };

  return (
    <div
      className="relative mx-auto h-[340px] w-full max-w-[640px] select-none sm:h-[460px]"
      style={{ perspective: "1400px" }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => {
        setPaused(false);
        if (stage.current) stage.current.style.transform = "rotateX(6deg)";
      }}
      onPointerMove={onParallax}
      onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
      onPointerUp={(e) => {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(1);
        if (e.key === "ArrowRight") go(-1);
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="מחלקות החנות"
      tabIndex={0}
    >
      <div
        ref={stage}
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{ transformStyle: "preserve-3d", transform: "rotateX(6deg)" }}
      >
        {categories.map((cat, i) => {
          let d = i - active;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const abs = Math.abs(d);
          const hidden = abs > 2;
          const isActive = d === 0;
          const card = (
            <>
              <Image src={cat.image} alt={cat.nameHe} fill sizes="320px" className="object-cover" draggable={false} />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/10 to-transparent" />
              <span className="absolute bottom-4 start-4 end-4 font-heading text-lg font-semibold text-white sm:text-2xl">{cat.nameHe}</span>
              {isActive && (
                <span className="absolute end-4 top-4 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">לצפייה במחלקה</span>
              )}
            </>
          );
          const cls =
            "absolute left-1/2 top-1/2 block aspect-[3/4] w-[52%] max-w-[300px] overflow-hidden rounded-2xl border border-white/15 bg-charcoal-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] [-webkit-box-reflect:below_6px_linear-gradient(transparent_70%,rgba(255,255,255,0.18))]";
          const style: React.CSSProperties = {
            transform: `translate(-50%, -54%) translateX(${-d * 62}%) translateZ(${-abs * 180}px) rotateY(${d * 42}deg) scale(${isActive ? 1.08 : 0.92})`,
            opacity: hidden ? 0 : 1 - abs * 0.22,
            zIndex: 10 - abs,
            pointerEvents: hidden ? "none" : "auto",
            transition: "transform 0.7s cubic-bezier(0.2,0.7,0.2,1), opacity 0.5s",
            filter: isActive ? "none" : "brightness(0.65)",
          };
          return isActive ? (
            <Link key={cat.id} href={`/category/${cat.slug}`} className={cls} style={style} draggable={false}>
              {card}
            </Link>
          ) : (
            <button key={cat.id} type="button" onClick={() => setActive(i)} className={cls} style={style} aria-label={cat.nameHe} tabIndex={hidden ? -1 : 0}>
              {card}
            </button>
          );
        })}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="הקודם" className="grid size-9 place-items-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur hover:bg-white/15">
          <ChevronRight className="size-5" />
        </button>
        <div className="flex gap-1.5" aria-hidden>
          {categories.map((c, i) => (
            <span key={c.id} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-7 bg-brand-400" : "w-1.5 bg-white/35"}`} />
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="הבא" className="grid size-9 place-items-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur hover:bg-white/15">
          <ChevronLeft className="size-5" />
        </button>
      </div>
    </div>
  );
}
