import { getAllProducts } from "@/lib/server/adminProducts";
import { readJson, writeJson } from "@/lib/server/fileStore";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

// Daily "product of the day" post to the Facebook page and Instagram account.
// Triggered by Cloud Scheduler through /api/cron/social-post. See docs/social-bot.md.

const FILE = "social-posts.json";
const GRAPH = "https://graph.facebook.com";

type Network = "facebook" | "instagram";

interface SocialPost {
  /** Israel calendar date, YYYY-MM-DD. */
  date: string;
  productId: string;
  /** Network -> id of the published post. */
  published: Partial<Record<Network, string>>;
}

const siteOrigin = () => process.env.SITE_URL || "https://appelectric.co.il";
const israelDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());

/** A random product with a photo that hasn't been posted yet; once all were posted, starts over. */
function pickProduct(products: Product[], history: SocialPost[]): Product | undefined {
  const eligible = products.filter((p) => p.images?.[0] && p.slug);
  const used = new Set(history.map((h) => h.productId));
  const fresh = eligible.filter((p) => !used.has(p.id));
  const pool = fresh.length ? fresh : eligible;
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildPost(product: Product) {
  const link = `${siteOrigin()}/product/${encodeURIComponent(product.slug)}`;
  const body = [
    `⭐ המלצת היום: ${product.nameHe}`,
    product.shortDescriptionHe,
    product.price > 0 ? `מחיר: ${formatPrice(product.price)}` : "צרו קשר לבירור מחיר",
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    link,
    imageUrl: `${siteOrigin()}/api/social-image/${encodeURIComponent(product.slug)}`,
    facebook: `${body}\n\nלפרטים: ${link}`,
    // Instagram captions can't hold clickable links.
    instagram: `${body}\n\n🔗 הקישור לאתר בביו\n\n#AppElectric #מוצריחשמל #מטבח`,
  };
}

async function graph(path: string, params: Record<string, string>, method: "GET" | "POST" = "POST") {
  const query = new URLSearchParams({ ...params, access_token: process.env.META_PAGE_TOKEN! });
  const res =
    method === "GET" ? await fetch(`${GRAPH}/${path}?${query}`) : await fetch(`${GRAPH}/${path}`, { method, body: query });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(data.error?.message || `Graph API ${res.status}`);
  return data;
}

async function publishFacebook(post: ReturnType<typeof buildPost>): Promise<string> {
  const data = await graph(`${process.env.META_PAGE_ID}/photos`, { url: post.imageUrl, caption: post.facebook });
  return data.post_id ?? data.id;
}

async function publishInstagram(post: ReturnType<typeof buildPost>): Promise<string> {
  const user = process.env.META_IG_USER_ID!;
  const container = await graph(`${user}/media`, { image_url: post.imageUrl, caption: post.instagram });
  // Instagram fetches the image asynchronously; publishing before it's done fails.
  for (let i = 0; i < 10; i++) {
    const { status_code } = await graph(container.id, { fields: "status_code" }, "GET");
    if (status_code === "FINISHED") break;
    if (status_code === "ERROR") throw new Error("Instagram could not process the image");
    await new Promise((r) => setTimeout(r, 3000));
  }
  const data = await graph(`${user}/media_publish`, { creation_id: container.id });
  return data.id;
}

/**
 * Publishes today's recommendation. Safe to call repeatedly: a network that already got today's post
 * is skipped, so a retry only fills in what failed. With `dryRun` nothing is published or saved.
 */
export async function runDailyPost(dryRun: boolean) {
  const [products, history] = await Promise.all([getAllProducts(), readJson<SocialPost[]>(FILE, [])]);
  const date = israelDate();
  const today = history.find((h) => h.date === date);
  const product = today ? products.find((p) => p.id === today.productId) : pickProduct(products, history);
  if (!product) throw new Error("No product available to post");
  const post = buildPost(product);
  if (dryRun) return { dryRun: true, product: product.nameHe, ...post };

  if (!process.env.META_PAGE_TOKEN) throw new Error("META_PAGE_TOKEN is not set");
  const targets: [Network, string | undefined, typeof publishFacebook][] = [
    ["facebook", process.env.META_PAGE_ID, publishFacebook],
    ["instagram", process.env.META_IG_USER_ID, publishInstagram],
  ];
  const entry: SocialPost = today ?? { date, productId: product.id, published: {} };
  const errors: Partial<Record<Network, string>> = {};

  for (const [network, accountId, publish] of targets) {
    if (!accountId || entry.published[network]) continue;
    try {
      entry.published[network] = await publish(post);
      // Saved after each success so a later failure never causes a duplicate post.
      await writeJson(FILE, [...history.filter((h) => h.date !== date), entry].slice(-2000));
    } catch (err) {
      errors[network] = err instanceof Error ? err.message : String(err);
    }
  }
  return { product: product.nameHe, published: entry.published, errors };
}
