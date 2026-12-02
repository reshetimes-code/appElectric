import { readJson, writeJson } from "@/lib/server/fileStore";
import { genId } from "@/lib/utils";
import type { Quote, QuoteItem } from "@/lib/types";

const FILE = "quotes.json";

export async function getQuotes(): Promise<Quote[]> {
  const all = await readJson<Quote[]>(FILE, []);
  return [...all].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getQuoteById(id: string): Promise<Quote | undefined> {
  return (await getQuotes()).find((q) => q.id === id);
}

export interface QuoteInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress?: string;
  customerCity?: string;
  items: QuoteItem[];
  discount?: number;
  notes?: string;
  validUntil?: string;
}

export function quoteTotals(quote: Pick<Quote, "items" | "discount">) {
  const subtotal = quote.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = Math.min(quote.discount ?? 0, subtotal);
  return { subtotal, discount, total: subtotal - discount };
}

export async function createQuote(input: QuoteInput): Promise<Quote> {
  const all = await readJson<Quote[]>(FILE, []);
  const next = all.reduce((max, q) => Math.max(max, Number(q.quoteNumber.replace(/\D/g, "")) || 0), 1000) + 1;
  const quote: Quote = { id: genId("quote"), quoteNumber: `Q-${next}`, ...input, createdAt: new Date().toISOString() };
  await writeJson(FILE, [...all, quote]);
  return quote;
}

/** Replaces the editable parts of a quote (lines, discount, validity, notes); the customer stays as is. */
export async function updateQuote(
  id: string,
  patch: Pick<QuoteInput, "items" | "discount" | "validUntil" | "notes">,
): Promise<Quote | undefined> {
  const all = await readJson<Quote[]>(FILE, []);
  const existing = all.find((q) => q.id === id);
  if (!existing) return undefined;
  const updated: Quote = { ...existing, ...patch };
  await writeJson(FILE, all.map((q) => (q.id === id ? updated : q)));
  return updated;
}

export async function deleteQuote(id: string): Promise<boolean> {
  const all = await readJson<Quote[]>(FILE, []);
  if (!all.some((q) => q.id === id)) return false;
  await writeJson(FILE, all.filter((q) => q.id !== id));
  return true;
}
