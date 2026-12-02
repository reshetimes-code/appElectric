import { readJson, writeJson } from "@/lib/server/fileStore";

const FILE = "product-suppliers.json";

/** Which supplier each product is bought from (productId -> supplierId). Admin-only, kept apart from Product
 * records for the same reason as product costs. Used by the order procurement automation. */
export async function getProductSuppliers(): Promise<Record<string, string>> {
  return readJson<Record<string, string>>(FILE, {});
}

export async function setProductSupplier(productId: string, supplierId: string | null): Promise<void> {
  const all = await getProductSuppliers();
  if (supplierId) all[productId] = supplierId;
  else delete all[productId];
  await writeJson(FILE, all);
}
