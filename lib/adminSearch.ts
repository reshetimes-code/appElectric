/** Joins the searchable fields of a list row into the value of its data-search attribute (read by ListSearch). */
export function searchText(...parts: (string | number | null | undefined | false)[]): string {
  return parts
    .filter((p): p is string | number => p !== undefined && p !== null && p !== false && String(p).trim() !== "")
    .map((p) => String(p).replace(/\|/g, " "))
    .join(" | ");
}
