import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { Star } from "lucide-react";
import { HeroBackdrop } from "@/components/home/three/HeroBackdrop";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getSiteContent } from "@/lib/server/siteContent";
import { siteImage, siteText } from "@/lib/siteContent";

function StarDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className="h-px w-16 bg-gradient-to-l from-brand-400 to-transparent sm:w-28" />
      <span className="flex items-center gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={14} className="fill-brand-400 text-brand-400" />
        ))}
      </span>
      <span className="h-px w-16 bg-gradient-to-r from-brand-400 to-transparent sm:w-28" />
    </div>
  );
}

// Drop a short mp4 at public/hero-video.mp4 (optional poster: public/hero-video-poster.jpg) and it plays as the hero background.
const HERO_VIDEO = fs.existsSync(path.join(process.cwd(), "public", "hero-video.mp4")) ? "/hero-video.mp4" : null;

export async function Hero() {
  const c = await getSiteContent();
  return (
    <section className="relative isolate overflow-hidden bg-charcoal-950">
      <Image src={siteImage(c, "hero")} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
      {HERO_VIDEO && (
        <video
          src={HERO_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
      )}
      <HeroBackdrop />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/70 to-charcoal-950/10 lg:bg-gradient-to-l lg:from-charcoal-950/90 lg:via-charcoal-950/45 lg:to-transparent"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-charcoal-950 to-transparent" />

      <Container className="relative flex min-h-[820px] flex-col justify-end gap-10 pb-16 pt-[360px] lg:min-h-[720px] lg:justify-center lg:pb-14 lg:pt-14">
        <div className="hero-rise flex flex-col gap-5 lg:max-w-[46%]">
          <Button href="/vip" variant="outline-light" size="lg" className="self-start">
            {siteText(c, "hero.cta2")}
          </Button>
          <StarDivider className="self-start" />
          <p className="text-sm font-semibold tracking-wide text-brand-400">{siteText(c, "hero.eyebrow")}</p>
          <h1 className="font-heading text-4xl font-bold leading-[1.15] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.6)] sm:text-6xl">
            {siteText(c, "hero.title")}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-charcoal-200">{siteText(c, "hero.subtitle")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/bundles" size="lg" className="shadow-[0_12px_32px_-4px_rgba(217,180,104,0.85)]">
              {siteText(c, "hero.cta1")}
            </Button>
          </div>
        </div>

      </Container>
    </section>
  );
}
