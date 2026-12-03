import { readJson, writeJson } from "@/lib/server/fileStore";
import { brands as seedBrands } from "@/lib/data/brands";
import { PHOTOS } from "@/lib/images";
import { isSameName, slugify } from "@/lib/utils";
import type { Brand } from "@/lib/types";

const FILE = "admin-brands.json";

/**
 * Brands created ad-hoc by an admin from the product form, in addition to
 * the fixed catalog in lib/data/brands.ts — parallel to
 * lib/server/adminCategories.ts. `id` is set equal to `slug` (as every seed
 * brand already does) so the existing synchronous `getBrandBySlug` lookups
 * elsewhere keep matching on `product.brandId` without every call site
 * needing to switch to this async list.
 */
export async function getAdminBrands(): Promise<Brand[]> {
  return readJson<Brand[]>(FILE, []);
}

/** Static catalog brands + admin-added ones — what the product form offers. */
export async function getAllBrands(): Promise<Brand[]> {
  // A brand that exists both built-in and admin-created (same slug) is listed once — the built-in one wins.
  const seedSlugs = new Set(seedBrands.map((b) => b.slug));
  return [...seedBrands, ...(await getAdminBrands()).filter((b) => !seedSlugs.has(b.slug))];
}

export async function createAdminBrand(nameHe: string): Promise<Brand> {
  const trimmed = nameHe.trim();
  if (!trimmed) throw new Error("שם מותג חסר");

  const all = await getAllBrands();
  // Adding a brand that already exists selects it, instead of creating a second copy ("asko-2").
  const existing = all.find((b) => isSameName(b.nameHe, trimmed) || isSameName(b.slug, trimmed));
  if (existing) return existing;
  const baseSlug = slugify(trimmed) || `brand-${Date.now().toString(36)}`;
  let slug = baseSlug;
  let n = 2;
  while (all.some((b) => b.slug === slug)) {
    slug = `${baseSlug}-${n++}`;
  }

  const brand: Brand = {
    id: slug,
    slug,
    nameHe: trimmed,
    logo: "",
    description: "",
    heroImage: PHOTOS.kitchenBright,
    premium: false,
  };

  const adminBrands = await getAdminBrands();
  await writeJson(FILE, [...adminBrands, brand]);
  return brand;
}
