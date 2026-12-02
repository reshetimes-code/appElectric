import { Hero } from "@/components/home/Hero";
import { ScrollShowcase } from "@/components/home/ScrollShowcase";
import { BrandStrip } from "@/components/home/BrandStrip";
import { SolutionsGallery } from "@/components/home/SolutionsGallery";
import { ProductRail } from "@/components/home/ProductRail";
import { BundleTeaser } from "@/components/home/BundleTeaser";
import { WhyUs } from "@/components/home/WhyUs";
import { LifestyleGrid } from "@/components/home/LifestyleGrid";
import { Testimonials } from "@/components/home/Testimonials";
import { VipCta } from "@/components/home/VipCta";
import { Reveal } from "@/components/ui/Reveal";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { getFeaturedProducts } from "@/lib/repo/products";
import { getAllProducts } from "@/lib/server/adminProducts";
import { getSiteContent } from "@/lib/server/siteContent";
import { siteText } from "@/lib/siteContent";
import { organizationJsonLd, jsonLdScriptProps } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const featured = getFeaturedProducts(8, await getAllProducts());
  const c = await getSiteContent();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScriptProps(organizationJsonLd())} />
      <Hero />
      <BrandStrip />
      <SolutionsGallery />
      <section className="bg-white py-16 sm:py-20">
        <Container className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow={siteText(c, "featured.eyebrow")} title={siteText(c, "featured.title")} description={siteText(c, "featured.description")} />
            <Button href="/bundles" variant="secondary">{siteText(c, "featured.cta")}</Button>
          </div>
          <ProductRail products={featured} />
        </Container>
      </section>
      <ScrollShowcase />
      <Reveal><BundleTeaser /></Reveal>
      <Reveal><WhyUs /></Reveal>
      <Reveal><LifestyleGrid /></Reveal>
      <Reveal><Testimonials /></Reveal>
      <Reveal><VipCta /></Reveal>
    </>
  );
}
