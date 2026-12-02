import { NextResponse } from "next/server";
import { getProjects, saveProjects, type Project } from "@/lib/server/projects";

export async function GET() {
  return NextResponse.json({ projects: await getProjects() });
}

export async function PUT(request: Request) {
  const { projects } = (await request.json()) as { projects?: Project[] };
  if (!Array.isArray(projects)) return NextResponse.json({ error: "נתונים לא תקינים" }, { status: 400 });
  await saveProjects(projects);
  return NextResponse.json({ ok: true });
}
