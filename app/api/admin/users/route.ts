import { NextResponse } from "next/server";
import { listUsers, createUser, updateUser, deleteUser, type UserRole } from "@/lib/server/adminUsers";

const ROLES: UserRole[] = ["admin", "editor", "worker"];

export async function GET() {
  return NextResponse.json({ users: await listUsers() });
}

export async function POST(request: Request) {
  const b = (await request.json()) as { username?: string; name?: string; password?: string; role?: UserRole };
  if (!b.role || !ROLES.includes(b.role)) return NextResponse.json({ error: "תפקיד לא תקין" }, { status: 400 });
  const result = await createUser({ username: b.username ?? "", name: b.name ?? "", password: b.password ?? "", role: b.role });
  if (typeof result === "string") return NextResponse.json({ error: result }, { status: 400 });
  return NextResponse.json({ user: result }, { status: 201 });
}

export async function PUT(request: Request) {
  const b = (await request.json()) as { id?: string; role?: UserRole; password?: string; name?: string };
  if (!b.id) return NextResponse.json({ error: "חסר מזהה" }, { status: 400 });
  if (b.role && !ROLES.includes(b.role)) return NextResponse.json({ error: "תפקיד לא תקין" }, { status: 400 });
  const err = await updateUser(b.id, { role: b.role, password: b.password || undefined, name: b.name });
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const { id } = (await request.json()) as { id?: string };
  if (!id || !(await deleteUser(id))) return NextResponse.json({ error: "משתמש לא נמצא" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
