"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

const ShowcaseScene = dynamic(() => import("./three/ShowcaseScene"), { ssr: false });

const STAGES = [
  { eyebrow: "קירור", title: "טריות מושלמת, בעיצוב שמרשים", text: "מקררי יין ומקררים משולבים עם תאורת LED ושליטה מדויקת בטמפרטורה." },
  { eyebrow: "אפייה", title: "תנורים שמבשלים כמו שף", text: "תנורים משולבים מהמותגים המובילים, עם ייעוץ והתאמה למטבח שלכם." },
  { eyebrow: "כביסה", title: "כביסה שקטה, חכמה וחסכונית", text: "מכונות כביסה ומייבשים ברמת יעילות גבוהה, עם התקנה מקצועית." },
  { eyebrow: "בישול", title: "כיריים אינדוקציה בלי פשרות", text: "חום מיידי, ניקוי קל ועיצוב זכוכית שמשתלב בכל מטבח." },
];

function canRender3D() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !!document.createElement("canvas").getContext("webgl2");
}
let cached: boolean | undefined;
const supported = () => (cached ??= canRender3D());

/** Scroll-driven 3D tour: the page stays pinned while the camera glides across each appliance. */
export function ScrollShowcase() {
  const host = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const headerOffset = useRef(0);
  const [stage, setStage] = useState(0);
  const [visible, setVisible] = useState(false);
  const [headerH, setHeaderH] = useState(0);
  const enabled = useSyncExternalStore(() => () => {}, supported, () => false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = Math.min(Math.max(-(r.top - headerOffset.current) / (r.height - window.innerHeight), 0), 1);
      progress.current = p;
      setStage(Math.round(p * (STAGES.length - 1)));
    };
    const measure = () => {
      const hd = document.querySelector("header");
      const pos = hd ? getComputedStyle(hd).position : "";
      headerOffset.current = hd && (pos === "sticky" || pos === "fixed") ? hd.getBoundingClientRect().height : 0;
      setHeaderH(hd && (pos === "sticky" || pos === "fixed") ? hd.getBoundingClientRect().height : 0);
      onScroll();
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      io.disconnect();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <section ref={host} className="relative h-[420vh] bg-charcoal-950" aria-label="סיור במכשירים">
      <div className="sticky flex flex-col overflow-hidden" style={{ top: headerH, height: `calc(100vh - ${headerH}px)` }}>
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <ShowcaseScene active={visible} progress={progress} />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950 via-transparent to-charcoal-950/70" />
        <Container className="relative flex h-full flex-col justify-between py-10 sm:py-14">
          <div className="max-w-md">
            <p className="text-sm font-semibold tracking-wide text-brand-400">{STAGES[stage].eyebrow}</p>
            <h2 key={stage} className="hero-rise-1 mt-2 font-heading text-3xl font-bold leading-tight text-white sm:text-5xl">
              {STAGES[stage].title}
            </h2>
            <p key={`t${stage}`} className="hero-rise-1 mt-4 text-base leading-relaxed text-charcoal-200">
              {STAGES[stage].text}
            </p>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div className="flex gap-2" aria-hidden>
              {STAGES.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === stage ? "w-10 bg-brand-400" : "w-4 bg-white/25"}`} />
              ))}
            </div>
            <Button href="/bundles" size="lg">
              לקולקציית הפרימיום
            </Button>
          </div>
        </Container>
      </div>
    </section>
  );
}
