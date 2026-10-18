import Image from "next/image";
import { Coffee, Flame, Gem, Star } from "lucide-react";
import { HeroBackdrop } from "@/components/home/three/HeroBackdrop";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getSiteContent } from "@/lib/server/siteContent";
import { siteImage, siteText } from "@/lib/siteContent";

function StarDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`flex items-center gap-3 ${className}`}>
      <span className="h-px w-16 bg-gradient-to-l from-brand-400 to-transparent sm:w-28" />
      <Star size={14} className="fill-brand-400 text-brand-400" />
      <span className="h-px w-16 bg-gradient-to-r from-brand-400 to-transparent sm:w-28" />
    </div>
  );
}

const FEATURES = [
  { icon: Flame, label: "טכנולוגיית בישול מתקדמת" },
  { icon: Gem, label: "עיצוב בלתי מתפשר" },
  { icon: Coffee, label: "חוויית קפה מקצועית" },
];

export async function Hero() {
  const c = await getSiteContent();
  return (
    <section className="relative isolate overflow-hidden bg-charcoal-950">
      <Image src={siteImage(c, "hero")} alt="" fill priority sizes="100vw" className="object-cover opacity-50" />
      <HeroBackdrop />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/70 to-charcoal-950/10 lg:bg-gradient-to-l lg:from-charcoal-950/90 lg:via-charcoal-950/45 lg:to-transparent"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-charcoal-950 to-transparent" />

      <Container className="relative flex min-h-[820px] flex-col justify-end gap-10 pb-10 pt-[360px] lg:min-h-[760px] lg:justify-between lg:pb-8 lg:pt-14">
        <div className="hero-rise flex flex-col gap-5 lg:max-w-[46%]">
          <StarDivider className="self-start" />
          <p className="text-sm font-semibold tracking-wide text-brand-400">{siteText(c, "hero.eyebrow")}</p>
          <h1 className="font-heading text-4xl font-bold leading-[1.15] text-white [text-shadow:0_2px_24px_rgba(0,0,0,0.6)] sm:text-6xl">
            {siteText(c, "hero.title")}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-charcoal-200">{siteText(c, "hero.subtitle")}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="/bundles" size="lg">
              {siteText(c, "hero.cta1")}
            </Button>
            <Button href="/vip" variant="outline-light" size="lg">
              {siteText(c, "hero.cta2")}
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-5">
          <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-5">
            {FEATURES.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.07] px-5 py-4 text-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md transition-colors hover:border-brand-400/60 hover:bg-white/[0.12] sm:flex-col sm:gap-3 sm:py-6 sm:text-center"
              >
                <Icon size={30} strokeWidth={1.4} className="shrink-0 text-brand-300" />
                <span className="font-heading text-base font-medium">{label}</span>
              </li>
            ))}
          </ul>
          <StarDivider />
        </div>
      </Container>
    </section>
  );
}
