/** Public origin used in links sent by email. Behind Cloud Run `request.url` reports the container's own
 * address (http://0.0.0.0:8080), which no supplier can open — so production always uses the real domain. */
export function publicOrigin(request: Request): string {
  if (process.env.NODE_ENV === "production") return process.env.SITE_URL || "https://appelectric.co.il";
  return new URL(request.url).origin;
}
