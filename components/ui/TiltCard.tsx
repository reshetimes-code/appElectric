"use client";

import { useRef, type ReactNode, type PointerEvent } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Link card that tilts in 3D toward the cursor with a moving glare. Touch devices get a plain card. */
export function TiltCard({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(900px) rotateY(${(px - 0.5) * 18}deg) rotateX(${(0.5 - py) * 18}deg) translateZ(14px)`;
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <Link ref={ref} href={href} onPointerMove={onMove} onPointerLeave={onLeave} className={cn("tilt-card", className)}>
      {children}
      <span aria-hidden className="tilt-glare" />
    </Link>
  );
}
