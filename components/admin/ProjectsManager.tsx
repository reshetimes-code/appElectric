"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Trash2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ListSearch } from "@/components/admin/ListSearch";
import { searchText } from "@/lib/adminSearch";
import { showError, showSuccess } from "@/lib/alert";
import type { Project } from "@/lib/server/projects";

/** Admin editor for the "הפרויקטים שלנו" gallery: upload a photo, add a title and text per project. */
export function ProjectsManager({ initial }: { initial: Project[] }) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initial);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function addPhotos(files: FileList) {
    setUploading(true);
    const added: Project[] = [];
    for (const file of Array.from(files)) {
      const body = new FormData();
      body.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "העלאה נכשלה");
        added.push({ id: `${Date.now()}-${added.length}`, image: data.url, title: "", text: "" });
      } catch (e) {
        showError(e instanceof Error ? e.message : "העלאה נכשלה", "העלאת תמונה נכשלה");
      }
    }
    setProjects((all) => [...all, ...added]);
    setUploading(false);
    if (input.current) input.current.value = "";
  }

  function patch(id: string, p: Partial<Project>) {
    setProjects((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)));
  }

  async function remove(id: string) {
    const next = projects.filter((x) => x.id !== id);
    setProjects(next);
    await save(next, "הפרויקט הוסר מהאתר");
  }

  async function save(list: Project[] = projects, message = "הגלריה נשמרה ומופיעה באתר") {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: list }),
      });
      if (!res.ok) throw new Error();
      showSuccess(message);
      router.refresh();
    } catch {
      showError("השמירה נכשלה");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ListSearch placeholder="חיפוש פרויקט — כותרת או טקסט…" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => (
          <div key={p.id} data-search={searchText(p.title, p.text)} className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-sand-300 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.title} className="aspect-[4/3] w-full rounded-[var(--radius-control)] object-cover" />
            <input
              value={p.title}
              onChange={(e) => patch(p.id, { title: e.target.value })}
              placeholder="כותרת (למשל: מטבח פרטי בהרצליה)"
              className="h-11 rounded-[var(--radius-control)] border border-sand-300 px-3 text-sm"
            />
            <textarea
              value={p.text}
              onChange={(e) => patch(p.id, { text: e.target.value })}
              placeholder="טקסט — פרטים על הפרויקט, הספק וכו'"
              rows={3}
              className="rounded-[var(--radius-control)] border border-sand-300 p-3 text-sm"
            />
            <button
              type="button"
              onClick={() => remove(p.id)}
              className="inline-flex items-center gap-1 self-start text-sm text-red-600 hover:underline"
            >
              <Trash2 size={15} /> הסרה
            </button>
          </div>
        ))}
      </div>

      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => e.target.files && addPhotos(e.target.files)} />
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => input.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />}
          העלאת תמונות
        </Button>
        <Button onClick={() => save()} disabled={saving}>
          <Save size={17} />
          {saving ? "שומר…" : "שמירה"}
        </Button>
      </div>
    </div>
  );
}
