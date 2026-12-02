import fs from "node:fs";
import path from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { formatPrice } from "@/lib/utils";
import { quoteTotals } from "@/lib/server/quotes";
import { LEGAL_ADDRESS, LEGAL_BUSINESS_ID, LEGAL_ENTITY_NAME_HE, LEGAL_PHONE, PHONE_DISPLAY } from "@/lib/siteConfig";
import type { DeliveryNote, PurchaseOrder, Quote } from "@/lib/types";

// PDF documents (quotes, purchase orders) rendered server-side so they can be linked, downloaded
// and shared from anywhere. pdf-lib has no RTL support, so Hebrew is reordered visually below.

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const MARGIN = 48;
const INK = rgb(0.11, 0.1, 0.09);
const MUTED = rgb(0.42, 0.39, 0.35);
const GOLD = rgb(0.61, 0.46, 0.14);
const LINE = rgb(0.88, 0.85, 0.8);

const HEBREW = /[֐-׿]/;
/**
 * Splits a line into runs in visual (left-to-right on the page) order. The embedded font's
 * layout (fontkit) already reverses and mirrors Hebrew glyphs itself, so Hebrew runs must be
 * handed over in logical order — only the order of the runs (Hebrew vs. Latin/number words)
 * is flipped here, and Latin/number runs are left untouched.
 */
function visualRuns(text: string): string[] {
  if (!HEBREW.test(text)) return [text];
  const runs: { rtl: boolean; words: string[] }[] = [];
  for (const w of text.split(" ")) {
    const rtl = HEBREW.test(w);
    const last = runs[runs.length - 1];
    if (last && last.rtl === rtl) last.words.push(w);
    else runs.push({ rtl, words: [w] });
  }
  return runs.map((r) => r.words.join(" ")).reverse();
}

let fontBytes: Buffer | null = null;
function loadFontBytes() {
  fontBytes ??= fs.readFileSync(path.join(process.cwd(), "public", "fonts", "Heebo.ttf"));
  return fontBytes;
}

class Doc {
  pdf!: PDFDocument;
  font!: PDFFont;
  page!: PDFPage;
  y = 0;

  static async create(title: string) {
    const d = new Doc();
    d.pdf = await PDFDocument.create();
    d.pdf.registerFontkit(fontkit);
    d.pdf.setTitle(title);
    d.pdf.setCreator("AppElectric");
    d.font = await d.pdf.embedFont(loadFontBytes(), { subset: true });
    d.addPage();
    return d;
  }

  addPage() {
    this.page = this.pdf.addPage([PAGE_W, PAGE_H]);
    this.y = PAGE_H - MARGIN;
  }

  ensure(space: number) {
    if (this.y - space < MARGIN) this.addPage();
  }

  width(text: string, size: number) {
    return this.runsWidth(visualRuns(text), size);
  }

  private runsWidth(runs: string[], size: number) {
    const space = this.font.widthOfTextAtSize(" ", size);
    return runs.reduce((sum, r) => sum + this.font.widthOfTextAtSize(r, size), 0) + space * Math.max(0, runs.length - 1);
  }

  /** Draws visually-ordered runs left to right starting at x. */
  private drawRuns(runs: string[], x: number, y: number, size: number, color: ReturnType<typeof rgb>) {
    const space = this.font.widthOfTextAtSize(" ", size);
    for (const r of runs) {
      this.page.drawText(r, { x, y, size, font: this.font, color });
      x += this.font.widthOfTextAtSize(r, size) + space;
    }
  }

  /** Draw text with its right edge at `xRight` (RTL), or its left edge at `xLeft`. */
  text(text: string, opts: { size?: number; color?: ReturnType<typeof rgb>; xRight?: number; xLeft?: number } = {}) {
    const size = opts.size ?? 11;
    const runs = visualRuns(text);
    const w = this.runsWidth(runs, size);
    const x = opts.xLeft ?? (opts.xRight ?? PAGE_W - MARGIN) - w;
    this.drawRuns(runs, x, this.y, size, opts.color ?? INK);
  }

  /** Word-wrap `text` to `maxWidth` (logical order), returning the lines. */
  wrap(text: string, size: number, maxWidth: number): string[] {
    const lines: string[] = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(" ")) {
        const next = line ? `${line} ${word}` : word;
        if (line && this.width(next, size) > maxWidth) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }

  rule(color = LINE) {
    this.page.drawLine({ start: { x: MARGIN, y: this.y }, end: { x: PAGE_W - MARGIN, y: this.y }, thickness: 0.8, color });
  }

  /** Letterhead: company details on the right, logo + domain centered; then title, number and date. */
  async header(title: string, number: string, date: string) {
    const top = this.y;
    const logo = await this.pdf.embedPng(fs.readFileSync(path.join(process.cwd(), "public", "logo.png")));
    const logoW = 160;
    const logoH = (logo.height / logo.width) * logoW;
    this.page.drawImage(logo, { x: (PAGE_W - logoW) / 2, y: top - logoH, width: logoW, height: logoH });
    const domain = "appelectric.co.il";
    this.page.drawText(domain, { x: (PAGE_W - this.font.widthOfTextAtSize(domain, 10)) / 2, y: top - logoH - 12, size: 10, font: this.font, color: MUTED });

    this.y = top - 10;
    this.text(LEGAL_ENTITY_NAME_HE, { size: 11 });
    // The comma is dropped so the RTL run splitting keeps the house number in place.
    for (const line of [LEGAL_ADDRESS.replace(",", ""), `עוסק מורשה ${LEGAL_BUSINESS_ID}`, `טלפון ${LEGAL_PHONE}`, `נייד ${PHONE_DISPLAY}`]) {
      this.y -= 13;
      this.text(line, { size: 9, color: MUTED });
    }
    this.y -= 14;
    this.rule(GOLD);
    this.y -= 28;
    this.text(title, { size: 20 });
    this.page.drawText(number, { x: MARGIN, y: this.y, size: 14, font: this.font, color: INK });
    this.y -= 18;
    this.page.drawText(date, { x: MARGIN, y: this.y, size: 9, font: this.font, color: MUTED });
    this.y -= 22;
  }

  field(label: string, value: string) {
    this.ensure(34);
    this.text(label, { size: 9, color: MUTED });
    this.y -= 15;
    for (const line of this.wrap(value, 12, PAGE_W - MARGIN * 2)) {
      this.ensure(16);
      this.text(line, { size: 12 });
      this.y -= 16;
    }
    this.y -= 6;
  }

  /** Four-column table row (RTL): product | quantity | unit price | total. */
  tableRow(cells: [string, string, string, string], opts: { header?: boolean; bold?: boolean } = {}) {
    const size = opts.header ? 9 : opts.bold ? 13 : 11;
    const color = opts.header ? MUTED : INK;
    const qtyRight = MARGIN + 250;
    const priceRight = MARGIN + 170;
    const totalRight = MARGIN + 80;
    const nameWidth = PAGE_W - MARGIN - (qtyRight + 12) - MARGIN;
    const lines = this.wrap(cells[0], size, nameWidth);
    this.ensure(lines.length * 15 + 12);
    const top = this.y;
    for (const line of lines) {
      this.text(line, { size, color });
      this.y -= 15;
    }
    const bottom = this.y;
    for (const [value, right] of [[cells[1], qtyRight], [cells[2], priceRight], [cells[3], totalRight]] as [string, number][]) {
      if (!value) continue;
      this.y = top;
      this.text(value, { size, color, xRight: right });
    }
    this.y = bottom - 4;
    this.rule();
    this.y -= 12;
  }

  async bytes() {
    return this.pdf.save();
  }
}

export async function buildQuotePdf(quote: Quote): Promise<Uint8Array> {
  const d = await Doc.create(`הצעת מחיר ${quote.quoteNumber}`);
  await d.header("הצעת מחיר", quote.quoteNumber, new Date(quote.createdAt).toLocaleDateString("he-IL"));
  d.field("לכבוד", quote.customerName);
  d.field("טלפון", quote.customerPhone);
  if (quote.customerEmail) d.field("אימייל", quote.customerEmail);
  if (quote.customerAddress || quote.customerCity) d.field("כתובת", [quote.customerAddress, quote.customerCity].filter(Boolean).join(", "));
  d.y -= 4;
  d.rule(GOLD);
  d.y -= 20;
  d.tableRow(["מוצר", "כמות", "מחיר ליחידה", 'סה"כ'], { header: true });
  for (const item of quote.items) d.tableRow([item.productName, String(item.quantity), formatPrice(item.price), formatPrice(item.price * item.quantity)]);
  const { subtotal, discount, total } = quoteTotals(quote);
  if (discount > 0) {
    d.tableRow(["סכום ביניים", "", "", formatPrice(subtotal)]);
    d.tableRow(["הנחה", "", "", `-${formatPrice(discount)}`]);
  }
  d.tableRow(['סה"כ להצעה', "", "", formatPrice(total)], { bold: true });
  if (quote.validUntil) d.field("תוקף ההצעה", `עד ${new Date(quote.validUntil).toLocaleDateString("he-IL")}`);
  if (quote.notes) d.field("הערות", quote.notes);
  return d.bytes();
}

export async function buildPurchaseOrderPdf(po: PurchaseOrder): Promise<Uint8Array> {
  const d = await Doc.create(`הזמנת רכש ${po.poNumber}`);
  await d.header("הזמנת רכש", po.poNumber, new Date(po.createdAt).toLocaleDateString("he-IL"));
  d.field("ספק", po.supplierName);
  if (po.customerName) d.field("שם לתיאום הספקה", po.customerName);
  if (po.customerPhone) d.field("טלפון לתיאום הספקה", po.customerPhone);
  d.field("כתובת להספקה", po.deliveryAddress);
  d.y -= 4;
  d.rule(GOLD);
  d.y -= 20;
  let total = 0;
  d.tableRow(["מוצר", "כמות", "מחיר ליחידה", 'סה"כ'], { header: true });
  for (const item of po.items) {
    total += item.costPrice * item.quantity;
    d.tableRow([item.productName, String(item.quantity), formatPrice(item.costPrice), formatPrice(item.costPrice * item.quantity)]);
  }
  d.tableRow(['סה"כ להזמנה', "", "", formatPrice(total)], { bold: true });
  if (po.notes) d.field("הערות", po.notes);
  return d.bytes();
}

export async function buildDeliveryNotePdf(note: DeliveryNote): Promise<Uint8Array> {
  const d = await Doc.create(`תעודת משלוח ${note.noteNumber}`);
  await d.header("תעודת משלוח", note.noteNumber, new Date(note.createdAt).toLocaleDateString("he-IL"));
  d.field("לכבוד", note.customerName);
  d.field("טלפון", note.customerPhone);
  if (note.customerEmail) d.field("אימייל", note.customerEmail);
  if (note.customerAddress || note.customerCity) d.field("כתובת", [note.customerAddress, note.customerCity].filter(Boolean).join(", "));
  if (note.deliveryDate) d.field("תאריך אספקה", new Date(note.deliveryDate).toLocaleDateString("he-IL"));
  d.y -= 4;
  d.rule(GOLD);
  d.y -= 20;
  d.tableRow(["מוצר", "כמות", "מחיר ליחידה", 'סה"כ'], { header: true });
  for (const item of note.items) d.tableRow([item.productName, String(item.quantity), formatPrice(item.price), formatPrice(item.price * item.quantity)]);
  const { subtotal, discount, total } = quoteTotals(note);
  if (discount > 0) {
    d.tableRow(["סכום ביניים", "", "", formatPrice(subtotal)]);
    d.tableRow(["הנחה", "", "", `-${formatPrice(discount)}`]);
  }
  d.tableRow(['סה"כ', "", "", formatPrice(total)], { bold: true });
  if (note.notes) d.field("הערות", note.notes);
  if (note.signature) {
    d.ensure(160);
    d.field("התקבל ונחתם על ידי", note.signature.name);
    d.field("מועד החתימה", new Date(note.signature.signedAt).toLocaleString("he-IL", { timeZone: "Asia/Jerusalem" }));
    const png = await d.pdf.embedPng(note.signature.image);
    const scale = Math.min(200 / png.width, 70 / png.height);
    const width = png.width * scale;
    const height = png.height * scale;
    d.ensure(height);
    d.page.drawImage(png, { x: PAGE_W - MARGIN - width, y: d.y - height, width, height });
    d.y -= height;
  }
  return d.bytes();
}
