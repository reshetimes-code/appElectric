import sharp from "sharp";
import { getAllProducts } from "@/lib/server/adminProducts";

export const dynamic = "force-dynamic";

/** The product's main photo as a square white-background JPEG — Instagram accepts only JPEG in limited ratios. */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug);
  const image = (await getAllProducts()).find((p) => p.slug === slug)?.images?.[0];
  if (!image) return new Response("Not found", { status: 404 });

  const origin = process.env.NODE_ENV === "production" ? process.env.SITE_URL || "https://appelectric.co.il" : new URL(request.url).origin;
  const source = await fetch(new URL(image, origin));
  if (!source.ok) return new Response("Image unavailable", { status: 502 });

  const jpeg = await sharp(Buffer.from(await source.arrayBuffer()))
    .flatten({ background: "#ffffff" })
    .resize(960, 960, { fit: "contain", background: "#ffffff" })
    .extend({ top: 60, bottom: 60, left: 60, right: 60, background: "#ffffff" })
    .jpeg({ quality: 90 })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" } });
}
