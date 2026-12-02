import { readJson, writeJson } from "@/lib/server/fileStore";
import { categories as seedCategories } from "@/lib/data/categories";
import { getAdminSubcategories } from "@/lib/server/adminSubcategories";
import { getMenuPlacement } from "@/lib/server/menuPlacement";
import { getCategoryNames } from "@/lib/server/categoryNames";
import { PHOTOS } from "@/lib/images";
import { genId, slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

const FILE = "admin-categories.json";

// Stray/duplicate categories created while testing the "add category" flow from
// the product form (e.g. a category that already exists as a subcategory under
// a fixed department). Hidden here rather than deleted from the store so no
// admin-entered data is lost, and any product already filed under them keeps working.
const HIDDEN_ADMIN_CATEGORY_IDS = new Set([
  "admin-cat-id-mtvi66vq-46520t276p4n1v2v3f0m5x49", // קטגוריית בדיקה חיה
  "admin-cat-id-mtvim7bk-373l1v623q1f4d3p2f1k350f", // טלוויזיה (already a subcategory of multimedia)
  "admin-cat-id-mufcq3r0-16056a1u2a3z434b47343x16", // כיריים אינדוקציה (already a subcategory of cooking)
  "admin-cat-id-mu44kqtu-0b5g1y6f28356o0m4m624f25", // קולטי אדים — removed from nav on request
  "admin-cat-id-mugvk5c9-60441x464i504x6l1v2f2l3d", // כיריים אינדוקציה (duplicate) — removed from nav on request
  "admin-cat-id-mugvqkmm-5p715e3l39446t0a0r6h0k70", // תנור משולב — removed from nav on request
  "admin-cat-id-mujy7npb-2i596q2a60576e5c6i5n311c", // מזגנים — removed from nav on request, replaced by the catalogs page
  // Superseded by the fixed "home-kitchen" category in lib/data/categories.ts; their products were moved there.
  "admin-cat-id-mw3ad8jj-4b4y356q6t4j2q0z6f1j1b34", // טוחני אשפה (+ מערכת קירור מים תת כיורי)
  "admin-cat-id-mwdkgqn7-1g6w4x0h106g4p325s0x3h32", // מוצרים לבית ולמטבח (admin-created duplicate)
  "admin-cat-id-muwbwtvr-3v3x4f012p6y6m3j2j0p5h0p", // קולט אדים — now cooking → קולטי אדים
  "admin-cat-id-muwfclzj-730v73296l0m4h16335i1y5i", // מכונת קפה — now home-kitchen → מכונות קפה
  "admin-cat-id-mutra8o3-1f5q66724b3q0g5q045t6a55", // סאונד — removed on request
  "admin-cat-id-mw62a4rf-5h4x1d4o184q5j1t68140r70", // מערכת קירור מים תת כיורי — now a subcategory of מוצרים לבית ולמטבח
]);

/**
 * Categories created ad-hoc by an admin from the product form (in addition to
 * the fixed catalog structure in lib/data/categories.ts). Each starts with
 * one default "כללי" subcategory so a product can be filed under it right
 * away — parallel to how lib/server/adminProducts.ts layers admin-added
 * products on top of the seed catalog.
 */
export async function getAdminCategories(): Promise<Category[]> {
  const all = await readJson<Category[]>(FILE, []);
  return all.filter((c) => !HIDDEN_ADMIN_CATEGORY_IDS.has(c.id));
}

/** Static catalog categories + admin-added ones, each with any admin-added
 * subcategories merged in — what customers browse (nav, category pages) and
 * what the product form offers. */
export async function getAllCategories(): Promise<Category[]> {
  const [adminCategories, adminSubcategories, placement, names] = await Promise.all([getAdminCategories(), getAdminSubcategories(), getMenuPlacement(), getCategoryNames()]);
  return [...seedCategories, ...adminCategories].map((c) => {
    const merged = adminSubcategories[c.id]?.length
      ? { ...c, subcategories: [...c.subcategories, ...adminSubcategories[c.id]] }
      : c;
    const named = names[c.id] ? { ...merged, nameHe: names[c.id] } : merged;
    return placement[c.id] ? { ...named, menuParentId: placement[c.id] } : named;
  });
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  return (await getAllCategories()).find((c) => c.slug === slug);
}

/** Deletes a category created from the admin (the fixed catalog categories can't be deleted). */
export async function deleteAdminCategory(id: string): Promise<boolean> {
  const all = await readJson<Category[]>(FILE, []);
  const next = all.filter((c) => c.id !== id);
  if (next.length === all.length) return false;
  await writeJson(FILE, next);
  return true;
}

export async function createAdminCategory(nameHe: string): Promise<Category> {
  const trimmed = nameHe.trim();
  if (!trimmed) throw new Error("שם קטגוריה חסר");

  const all = await getAllCategories();
  const baseSlug = slugify(trimmed) || genId("category");
  let slug = baseSlug;
  let n = 2;
  while (all.some((c) => c.slug === slug)) {
    slug = `${baseSlug}-${n++}`;
  }

  const id = `admin-cat-${genId()}`;
  const category: Category = {
    id,
    slug,
    nameHe: trimmed,
    departmentId: id,
    image: PHOTOS.kitchenBright,
    filterKind: "generic",
    subcategories: [{ id: `${id}-general`, slug: "general", nameHe: "כללי" }],
  };

  const adminCategories = await getAdminCategories();
  await writeJson(FILE, [...adminCategories, category]);
  return category;
}
