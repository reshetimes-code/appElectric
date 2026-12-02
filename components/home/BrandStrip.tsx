import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { brands } from "@/lib/data/brands";
import { getAllProducts } from "@/lib/server/adminProducts";

export async function BrandStrip() {
  const usedBrandIds = new Set((await getAllProducts()).map((p) => p.brandId));
  const shownBrands = brands.filter((b) => usedBrandIds.has(b.id));
  if (shownBrands.length === 0) return null;

  return (
    <section className="border-y border-sand-300 bg-white py-8">
      {/* dir=ltr + translateX(0 → -50%) makes the logos travel right → left. */}
      <div dir="ltr" className="brand-marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="brand-marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-14 pe-14">
              {shownBrands.map((b) => (
                <li key={b.id} className="shrink-0">
                  <Link
                    href={`/brand/${b.slug}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="opacity-90 transition-opacity hover:opacity-100"
                    aria-label={b.nameHe}
                  >
                    <BrandLogo brand={b} />
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <Container>
        <p className="mt-5 text-xs text-charcoal-400">
          המותגים המוצגים הינם לצורכי הדגמה בלבד ואינם מהווים אישור להסכם הפצה רשמי עם היבואן.
        </p>
      </Container>
    </section>
  );
}
