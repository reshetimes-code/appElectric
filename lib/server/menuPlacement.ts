import { readJson, writeJson } from "@/lib/server/fileStore";

const FILE = "menu-placement.json";

/** Which category each category is nested under in the storefront nav (categoryId -> parent categoryId).
 * Categories not listed are top-level nav items. */
export async function getMenuPlacement(): Promise<Record<string, string>> {
  return readJson<Record<string, string>>(FILE, {});
}

export async function setMenuParent(categoryId: string, parentId: string | null): Promise<void> {
  const all = await getMenuPlacement();
  if (parentId) all[categoryId] = parentId;
  else delete all[categoryId];
  await writeJson(FILE, all);
}
