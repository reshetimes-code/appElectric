import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { getProjects } from "@/lib/server/projects";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await getProjects();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הפרויקטים שלנו</h1>
        <p className="mt-1 text-sm text-charcoal-500">
          גלריית תמונות עם טקסט שמוצגת בעמוד &quot;סט פרימיום&quot; — להצגת פרויקטים של ספקים. לחץ &quot;שמירה&quot; כדי לפרסם.
        </p>
      </div>
      <ProjectsManager initial={projects} />
    </div>
  );
}
