import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const ilsFormatter = new Intl.NumberFormat("he-IL", {
  style: "currency",
  currency: "ILS",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number) {
  return ilsFormatter.format(value);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("he-IL").format(value);
}

/** True when two names differ only by case, spaces or punctuation ("Sub-Zero" and "SUB ZERO"). */
export function isSameName(a: string, b: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return norm(a) !== "" && norm(a) === norm(b);
}

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9֐-׿]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Normalizes a phone number to the country-code-first, no-leading-zero,
 * digits-only format wa.me links require. Suppliers are sometimes entered in
 * local Israeli format (leading 0, e.g. "0523715599") despite the form
 * asking for a country code — this makes the number work either way instead
 * of producing a wa.me link that silently fails to open a chat.
 */
export function toWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `972${digits.slice(1)}`;
  return digits;
}

// Uses the Web Crypto API (available in the browser, Node, and edge
// runtimes alike) instead of Math.random() — some of these ids (order
// numbers in particular) double as an unguessable access token for public,
// unauthenticated lookups, so they need real randomness, not just uniqueness.
export function genId(prefix = "id") {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const random = Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("");
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export const AVAILABILITY_LABELS: Record<string, string> = {
  immediate: "זמין לאספקה מיידית",
  "in-stock": "במלאי",
  limited: "מלאי מוגבל",
  "personal-import": "בהזמנה מיוחדת – צרו קשר למועד אספקה",
  "out-of-stock": "אזל מהמלאי",
  "call-me-back": "חזרו אליי",
};

export const AVAILABILITY_TONE: Record<string, "success" | "warning" | "info" | "muted"> = {
  immediate: "success",
  "in-stock": "success",
  limited: "warning",
  "personal-import": "info",
  "out-of-stock": "muted",
  "call-me-back": "info",
};
