import { Star } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Hero3DSlider } from "@/components/home/Hero3DSlider";

/** Dark showcase band under the hero: 3D coverflow of the store departments. */
export function DepartmentSlider() {
  return (
    <section className="overflow-x-clip bg-charcoal-950 pb-20 pt-6">
      <Container className="flex flex-col items-center gap-10">
        <div className="text-center">
          <div aria-hidden className="mb-3 flex items-center justify-center gap-3">
            <span className="h-px w-12 bg-gradient-to-l from-brand-400 to-transparent" />
            <Star size={12} className="fill-brand-400 text-brand-400" />
            <span className="h-px w-12 bg-gradient-to-r from-brand-400 to-transparent" />
          </div>
          <h2 className="font-heading text-3xl font-bold text-white sm:text-4xl">המחלקות שלנו</h2>
          <p className="mt-2 text-charcoal-300">החליקו, גררו או לחצו כדי לגלות</p>
        </div>
        <div className="w-full">
          <Hero3DSlider />
        </div>
      </Container>
    </section>
  );
}
