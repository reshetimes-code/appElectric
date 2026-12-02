import { readJson, writeJson } from "@/lib/server/fileStore";

const FILE = "category-names.json";

/** Admin-chosen display names for categories (categoryId -> name). Applies to every category, fixed or admin-created. */
export async function getCategoryNames(): Promise<Record<string, string>> {
  return readJson<Record<string, string>>(FILE, {});
}

export async function setCategoryName(categoryId: string, nameHe: string): Promise<void> {
  const all = await getCategoryNames();
  all[categoryId] = nameHe;
  await writeJson(FILE, all);
}
