export const CATALOG_BUCKET = "appelectric-510209-uploads";
import { CATALOG_CHUNK_BYTES, CATALOG_MAX_BYTES } from "@/lib/catalogLimits";

export { CATALOG_CHUNK_BYTES, CATALOG_MAX_BYTES };
export const CATALOG_MAX_CHUNKS = Math.ceil(CATALOG_MAX_BYTES / CATALOG_CHUNK_BYTES);

/** Allowed catalog file types: extension -> content type. */
export const CATALOG_FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

/** Checks the first bytes of a file match its claimed extension. */
export function matchesFileSignature(ext: string, head: Buffer): boolean {
  if (ext === "pdf") return head.subarray(0, 5).toString("latin1") === "%PDF-";
  if (ext === "docx" || ext === "xlsx") return head[0] === 0x50 && head[1] === 0x4b; // zip "PK"
  return head[0] === 0xd0 && head[1] === 0xcf && head[2] === 0x11 && head[3] === 0xe0; // legacy OLE (doc/xls)
}

export function isValidUploadId(id: string): boolean {
  return /^[a-z0-9-]{8,80}$/.test(id);
}
