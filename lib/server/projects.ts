import { readJson, writeJson } from "@/lib/server/fileStore";

const FILE = "projects.json";

/** "הפרויקטים שלנו" gallery item — a photo with a title and free text, managed from /admin/projects. */
export interface Project {
  id: string;
  image: string;
  title: string;
  text: string;
}

export async function getProjects(): Promise<Project[]> {
  return readJson<Project[]>(FILE, []);
}

export async function saveProjects(projects: Project[]): Promise<void> {
  await writeJson(
    FILE,
    projects
      .filter((p) => p.image)
      .map((p) => ({ id: String(p.id), image: String(p.image), title: String(p.title ?? "").slice(0, 120), text: String(p.text ?? "").slice(0, 1000) })),
  );
}
