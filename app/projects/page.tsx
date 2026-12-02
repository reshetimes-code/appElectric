import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProjects } from "@/lib/server/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "הפרויקטים שלנו",
  description: "מטבחים ופרויקטים שליווינו — תמונות והסברים על הציוד והעיצוב.",
};

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="py-8 sm:py-10">
      <Container className="flex flex-col gap-8">
        <Breadcrumbs items={[{ label: "הפרויקטים שלנו" }]} />
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900 sm:text-3xl">הפרויקטים שלנו</h1>

        {projects.length === 0 ? (
          <p className="text-sm text-charcoal-500">אין כרגע פרויקטים להצגה.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-[var(--radius-card)] border border-sand-300 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                {(p.title || p.text) && (
                  <figcaption className="flex flex-col gap-1 p-4">
                    {p.title && <span className="font-heading text-base font-semibold text-charcoal-900">{p.title}</span>}
                    {p.text && <span className="whitespace-pre-line text-sm leading-relaxed text-charcoal-500">{p.text}</span>}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
