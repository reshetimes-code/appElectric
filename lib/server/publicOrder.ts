import { getAllProducts } from "@/lib/server/adminProducts";
import { getActiveBundles } from "@/lib/server/adminBundles";
import { genId } from "@/lib/utils";
import type { OrderInput } from "@/lib/server/orders";
import type { CartLine } from "@/lib/types";

const MAX_LINES = 50;
const MAX_QUANTITY = 999;

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** Rebuilds a checkout request from an untrusted body. Only known fields are copied, and every price comes
 * from the server catalog or the active bundle — whatever prices the browser sent are ignored. Lines for
 * products that no longer exist are dropped (the cart hides them too). Returns null if nothing valid is left. */
export async function buildPublicOrder(body: unknown): Promise<OrderInput | null> {
  const raw = (body ?? {}) as { lines?: unknown; customer?: Record<string, unknown>; deliveryOption?: unknown; notes?: unknown };
  const customer = {
    name: text(raw.customer?.name, 100),
    phone: text(raw.customer?.phone, 30),
    email: text(raw.customer?.email, 200) || undefined,
    address: text(raw.customer?.address, 300),
    city: text(raw.customer?.city, 100),
  };
  if (!customer.name || !customer.phone || !customer.address) return null;
  if (!Array.isArray(raw.lines) || raw.lines.length === 0 || raw.lines.length > MAX_LINES) return null;

  const [products, bundles] = await Promise.all([getAllProducts(), getActiveBundles()]);
  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: CartLine[] = [];
  let subtotal = 0;

  for (const item of raw.lines as (Partial<CartLine> | null)[]) {
    const product = typeof item?.productId === "string" ? productMap.get(item.productId) : undefined;
    const quantity = Math.floor(Number(item?.quantity));
    if (!product || !(quantity >= 1 && quantity <= MAX_QUANTITY)) continue;

    const bundle = bundles.find((b) => b.id === item?.bundleId);
    const bundleItem = bundle?.items.find((i) => i.productId === product.id);
    lines.push({
      id: genId("line"),
      productId: product.id,
      quantity,
      services: [],
      ...(bundle && bundleItem ? { bundleId: bundle.id, priceOverride: bundleItem.price } : {}),
    });
    subtotal += (bundleItem?.price ?? product.price) * quantity;
  }
  if (lines.length === 0) return null;

  return {
    lines,
    subtotal,
    customer,
    deliveryOption: raw.deliveryOption === "משלוח סטנדרטי" ? "משלוח סטנדרטי" : "משלוח מתואם",
    notes: text(raw.notes, 2000) || undefined,
  };
}
