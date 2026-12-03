import { readJson, writeJson } from "@/lib/server/fileStore";
import { genId } from "@/lib/utils";
import type { DeliveryNote } from "@/lib/types";

const FILE = "delivery-notes.json";

export type DeliveryNoteInput = Pick<
  DeliveryNote,
  "customerName" | "customerPhone" | "customerEmail" | "customerAddress" | "customerCity" | "items" | "discount" | "notes" | "deliveryDate"
>;

export async function getDeliveryNotes(): Promise<DeliveryNote[]> {
  const all = await readJson<DeliveryNote[]>(FILE, []);
  return [...all].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function getDeliveryNoteById(id: string): Promise<DeliveryNote | undefined> {
  return (await getDeliveryNotes()).find((n) => n.id === id);
}

export async function createDeliveryNote(input: DeliveryNoteInput): Promise<DeliveryNote> {
  const all = await readJson<DeliveryNote[]>(FILE, []);
  const next = all.reduce((max, n) => Math.max(max, Number(n.noteNumber.replace(/\D/g, "")) || 0), 1000) + 1;
  const note: DeliveryNote = { ...input, id: genId("dn"), noteNumber: `D-${next}`, createdAt: new Date().toISOString() };
  await writeJson(FILE, [...all, note]);
  return note;
}

async function patchNote(id: string, patch: Partial<DeliveryNote>): Promise<DeliveryNote | undefined> {
  const all = await readJson<DeliveryNote[]>(FILE, []);
  const existing = all.find((n) => n.id === id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  await writeJson(FILE, all.map((n) => (n.id === id ? updated : n)));
  return updated;
}

/** A signed note is final: a second signature attempt returns "already" and changes nothing. */
export async function signDeliveryNote(id: string, name: string, image: string): Promise<DeliveryNote | "already" | undefined> {
  const note = await getDeliveryNoteById(id);
  if (!note) return undefined;
  if (note.signature) return "already";
  return patchNote(id, { signature: { name, image, signedAt: new Date().toISOString() }, seenByAdmin: false });
}

/** A signed note is what the customer agreed to, so it can no longer be changed. */
export async function updateDeliveryNote(id: string, input: DeliveryNoteInput): Promise<DeliveryNote | "signed" | undefined> {
  const note = await getDeliveryNoteById(id);
  if (!note) return undefined;
  if (note.signature) return "signed";
  return patchNote(id, input);
}

export async function markDeliveryNoteSeen(id: string): Promise<void> {
  await patchNote(id, { seenByAdmin: true });
}

export async function deleteDeliveryNote(id: string): Promise<boolean> {
  const all = await readJson<DeliveryNote[]>(FILE, []);
  if (!all.some((n) => n.id === id)) return false;
  await writeJson(FILE, all.filter((n) => n.id !== id));
  return true;
}
