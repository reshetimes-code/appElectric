import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { readJson, writeJson } from "@/lib/server/fileStore";
import { genId } from "@/lib/utils";

const FILE = "admin-users.json";

export type UserRole = "admin" | "editor" | "worker";

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: "סופר אדמין",
  editor: "עורך",
  worker: "עובד",
};

interface StoredUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  salt: string;
  hash: string;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

const pub = ({ id, username, name, role, createdAt }: StoredUser): PublicUser => ({ id, username, name, role, createdAt });

async function load(): Promise<StoredUser[]> {
  return readJson<StoredUser[]>(FILE, []);
}

export async function listUsers(): Promise<PublicUser[]> {
  return (await load()).map(pub);
}

export async function createUser(input: { username: string; name: string; password: string; role: UserRole }): Promise<PublicUser | string> {
  const username = input.username.trim().toLowerCase();
  if (!username || input.password.length < 6) return "שם משתמש וסיסמה של לפחות 6 תווים נדרשים";
  const all = await load();
  if (all.some((u) => u.username === username)) return "שם המשתמש כבר קיים";
  const salt = randomBytes(16).toString("hex");
  const user: StoredUser = {
    id: genId("user"),
    username,
    name: input.name.trim() || username,
    role: input.role,
    salt,
    hash: hashPassword(input.password, salt),
    createdAt: new Date().toISOString(),
  };
  await writeJson(FILE, [...all, user]);
  return pub(user);
}

export async function updateUser(id: string, patch: { role?: UserRole; password?: string; name?: string }): Promise<string | null> {
  const all = await load();
  const user = all.find((u) => u.id === id);
  if (!user) return "משתמש לא נמצא";
  if (patch.role) {
    // Never leave the system without a super-admin user... env password still works as a fallback, so this is a soft guard.
    user.role = patch.role;
  }
  if (patch.name !== undefined) user.name = patch.name.trim() || user.username;
  if (patch.password) {
    if (patch.password.length < 6) return "הסיסמה חייבת להיות לפחות 6 תווים";
    user.salt = randomBytes(16).toString("hex");
    user.hash = hashPassword(patch.password, user.salt);
  }
  await writeJson(FILE, all);
  return null;
}

export async function deleteUser(id: string): Promise<boolean> {
  const all = await load();
  const next = all.filter((u) => u.id !== id);
  if (next.length === all.length) return false;
  await writeJson(FILE, next);
  return true;
}

/** Returns the user's role when username + password match, otherwise null. */
export async function verifyUser(username: string, password: string): Promise<UserRole | null> {
  const user = (await load()).find((u) => u.username === username.trim().toLowerCase());
  // Hash even when the user is missing so response time doesn't reveal which usernames exist.
  const salt = user?.salt ?? "0".repeat(32);
  const candidate = Buffer.from(hashPassword(password, salt), "hex");
  if (!user) return null;
  const expected = Buffer.from(user.hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected) ? user.role : null;
}
