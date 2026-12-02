import { Firestore } from "@google-cloud/firestore";

// Guards against accidental import from client bundles.
if (typeof window !== "undefined") {
  throw new Error("lib/server/rateLimit.ts must only be imported from server code");
}

// Simple fixed-window rate limiter backed by Firestore, so the count is
// shared across every Cloud Run instance (an in-memory counter wouldn't be —
// each instance would have its own, making it trivial to bypass by hitting
// whichever instance has the freshest counter). Used only on the few
// sensitive endpoints where brute-forcing/spamming actually matters (admin
// login, order lookup, order creation) — not on every request site-wide.
const firestore = new Firestore({ projectId: "appelectric-510209" });

// The site's public address. A Google load balancer appends "<client>, <its own address>" to x-forwarded-for.
const SITE_IP = "136.81.93.127";

/** Google's front end appends the address it actually saw to the END of x-forwarded-for; everything before
 * that is sent by the caller and can be faked. Revisit if the site's IP changes or a CDN is put in front. */
export function getClientIp(request: Request): string {
  const hops = (request.headers.get("x-forwarded-for") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  if (hops.at(-1) === SITE_IP) hops.pop();
  return hops.at(-1) || "unknown";
}

/** Returns true if this call is allowed, false if the limit was already hit
 * for the current window. */
export async function checkRateLimit(scope: string, identifier: string, limit: number, windowMs: number): Promise<boolean> {
  const ref = firestore.collection("rateLimits").doc(`${scope}:${identifier}`);
  const now = Date.now();
  try {
    return await firestore.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const data = snap.exists ? (snap.data() as { count: number; windowStart: number }) : undefined;
      if (!data || now - data.windowStart > windowMs) {
        tx.set(ref, { count: 1, windowStart: now });
        return true;
      }
      if (data.count >= limit) return false;
      tx.update(ref, { count: data.count + 1 });
      return true;
    });
  } catch {
    // If Firestore is unreachable, fail open rather than taking the whole
    // site down over a rate-limit check.
    return true;
  }
}
