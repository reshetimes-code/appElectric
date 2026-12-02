import nodemailer from "nodemailer";
import type { CustomerOrder, DeliveryNote, PurchaseOrder } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

// Sends the "new order" email to the admin inbox via Gmail SMTP. Requires
// SMTP_USER (a Gmail address) + SMTP_PASS (an "App Password" for that
// account — https://myaccount.google.com/apppasswords, not the regular Gmail
// password) in the environment. Without them, sending is skipped and a
// warning is logged — the order itself is never blocked by email delivery.
let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

async function sendMail(opts: { to: string; bcc?: string; subject: string; html: string; text: string; attachments?: { filename: string; content: Buffer }[] }): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.warn(`[email] SMTP_USER/SMTP_PASS not set — skipping email "${opts.subject}" to ${opts.to}`);
    return false;
  }
  try {
    await t.sendMail({
      from: `"AppElectric" <${process.env.SMTP_USER}>`,
      to: opts.to,
      bcc: opts.bcc,
      attachments: opts.attachments,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    });
    return true;
  } catch (err) {
    // Never let an email failure surface to the customer placing the order.
    console.error("[email] failed to send:", err);
    return false;
  }
}

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Fire-and-forget: notifies the admin inbox that a customer just placed an order. */
export function sendNewOrderEmail(order: CustomerOrder, productNames: Map<string, string>) {
  const to = process.env.ADMIN_NOTIFY_EMAIL || "okpedi@gmail.com";
  const lineLabel = (line: CustomerOrder["lines"][number]) => line.customName ?? productNames.get(line.productId) ?? "מוצר לא ידוע";
  const itemsText = order.lines.map((line) => `  • ${line.quantity} × ${lineLabel(line)}`).join("\n");
  const itemsHtml = order.lines.map((line) => `<li>${line.quantity} × ${esc(lineLabel(line))}</li>`).join("");

  const text = [
    `התקבלה הזמנה חדשה: ${order.orderNumber}`,
    `לקוח: ${order.customer.name} | ${order.customer.phone}`,
    order.customer.email ? `אימייל: ${order.customer.email}` : "",
    `כתובת: ${order.customer.address}, ${order.customer.city}`,
    `אופן משלוח: ${order.deliveryOption}`,
    `סה"כ: ${formatPrice(order.subtotal)}`,
    "",
    "פריטים:",
    itemsText,
    order.notes ? `\nהערות: ${order.notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; font-size: 15px; color: #1f1b16;">
      <h2 style="margin: 0 0 12px;">🛒 הזמנה חדשה: ${order.orderNumber}</h2>
      <p style="margin: 0 0 4px;"><b>לקוח:</b> ${esc(order.customer.name)} — ${esc(order.customer.phone)}</p>
      ${order.customer.email ? `<p style="margin: 0 0 4px;"><b>אימייל:</b> ${esc(order.customer.email)}</p>` : ""}
      <p style="margin: 0 0 4px;"><b>כתובת:</b> ${esc(order.customer.address)}, ${esc(order.customer.city)}</p>
      <p style="margin: 0 0 4px;"><b>אופן משלוח:</b> ${esc(order.deliveryOption)}</p>
      <p style="margin: 0 0 12px;"><b>סה"כ:</b> ${formatPrice(order.subtotal)}</p>
      <p style="margin: 0 0 4px;"><b>פריטים:</b></p>
      <ul style="margin: 0 0 12px; padding-inline-start: 1.25em;">${itemsHtml}</ul>
      ${order.notes ? `<p style="margin: 0 0 12px;"><b>הערות:</b> ${esc(order.notes)}</p>` : ""}
      <p style="color: #6b6259; font-size: 13px;">נשלח אוטומטית ממערכת AppElectric.</p>
    </div>
  `;

  return sendMail({ to, subject: `הזמנה חדשה באתר — ${order.orderNumber}`, html, text });
}

/** Emails a purchase order to its supplier. Resolves true only if the mail was actually sent.
 * The supplier only learns what is needed to deliver: products, the delivery address (street + city) and the
 * customer's name + phone — never the customer's email or the order notes. */
export function sendPurchaseOrderEmail(po: PurchaseOrder, documentUrl: string): Promise<boolean> {
  const total = po.items.reduce((sum, i) => sum + i.costPrice * i.quantity, 0);
  const text = [
    `הזמנת רכש ${po.poNumber} מ-AppElectric`,
    "",
    ...po.items.map((i) => `  • ${i.quantity} × ${i.productName}${i.costPrice > 0 ? ` — ${formatPrice(i.costPrice)} ליחידה` : ""}`),
    total > 0 ? `סה"כ: ${formatPrice(total)}` : "",
    "",
    "פרטים לתיאום ההספקה:",
    po.customerName ? `שם: ${po.customerName}` : "",
    po.customerPhone ? `טלפון: ${po.customerPhone}` : "",
    `כתובת: ${po.deliveryAddress}`,
    "",
    `לצפייה בהזמנה, אישור קבלה, הדפסה והורדת PDF: ${documentUrl}`,
    "— AppElectric",
  ]
    .filter((l, i, arr) => l !== "" || (arr[i - 1] !== "" && i !== 0))
    .join("\n");
  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; font-size: 15px; color: #1f1b16;">
      <h2 style="margin: 0 0 12px;">הזמנת רכש ${esc(po.poNumber)} — AppElectric</h2>
      <ul style="margin: 0 0 12px; padding-inline-start: 1.25em;">${po.items
        .map((i) => `<li>${i.quantity} × ${esc(i.productName)}${i.costPrice > 0 ? ` — ${formatPrice(i.costPrice)} ליחידה` : ""}</li>`)
        .join("")}</ul>
      ${total > 0 ? `<p style="margin: 0 0 12px;"><b>סה"כ:</b> ${formatPrice(total)}</p>` : ""}
      <p style="margin: 0 0 4px;"><b>פרטים לתיאום ההספקה:</b></p>
      ${po.customerName ? `<p style="margin: 0 0 2px;">שם: ${esc(po.customerName)}</p>` : ""}
      ${po.customerPhone ? `<p style="margin: 0 0 2px;">טלפון: ${esc(po.customerPhone)}</p>` : ""}
      <p style="margin: 0 0 12px;">כתובת: ${esc(po.deliveryAddress)}</p>
      <p style="margin: 12px 0;"><a href="${documentUrl}" style="background:#9c7524;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">צפייה בהזמנה ואישור קבלה</a></p>
      <p style="color:#6b6259;font-size:13px;">בדף ההזמנה אפשר להדפיס, להוריד PDF וללחוץ "קיבלתי את ההזמנה".</p>
    </div>`;
  // Hidden copy to the shop owner; the supplier doesn't see this address.
  const bcc = process.env.ADMIN_NOTIFY_EMAIL || "okpedi@gmail.com";
  return sendMail({ to: po.supplierEmail, bcc, subject: `הזמנת רכש ${po.poNumber} — AppElectric`, html, text });
}

/** Automatic reply to the shop owner when a supplier presses the receipt button on the order page. */
export function sendSupplierConfirmedEmail(po: PurchaseOrder): Promise<boolean> {
  const to = process.env.ADMIN_NOTIFY_EMAIL || "okpedi@gmail.com";
  const who = po.customerName ? ` (לקוח: ${po.customerName})` : "";
  const note = "ההזמנה תישלח ללקוח לפי הפרטים לתיאום ההספקה.";
  const text = `הספק ${po.supplierName} אישר: ההזמנה ${po.poNumber}${who} התקבלה והיא בטיפול.\n${note}`;
  const html = `<div dir="rtl" style="font-family: Arial, sans-serif; font-size: 15px;"><h2 style="margin:0 0 10px;">✅ ההזמנה התקבלה והיא בטיפול</h2><p>הספק <b>${esc(po.supplierName)}</b> אישר שהזמנת הרכש <b>${esc(po.poNumber)}</b>${esc(who)} התקבלה והיא בטיפול.</p><p>${note}</p></div>`;
  return sendMail({ to, subject: `הזמנת רכש ${po.poNumber} התקבלה אצל ${po.supplierName} והיא בטיפול`, html, text });
}

/** After the customer signs: the shop owner (and the customer, if the note has an email) get the signed copy. */
export async function sendDeliverySignedEmails(note: DeliveryNote, documentUrl: string, pdf: Uint8Array): Promise<void> {
  const owner = process.env.ADMIN_NOTIFY_EMAIL || "okpedi@gmail.com";
  const subject = `תעודת משלוח ${note.noteNumber} נחתמה — ${note.customerName}`;
  const attachments = [{ filename: `${note.noteNumber}.pdf`, content: Buffer.from(pdf) }];
  const mail = (to: string, intro: string) =>
    sendMail({
      to,
      subject,
      attachments,
      text: `${intro}\nלצפייה בתעודה החתומה: ${documentUrl}\n— AppElectric`,
      html: `<div dir="rtl" style="font-family: Arial, sans-serif; font-size: 15px;"><h2 style="margin:0 0 10px;">✅ תעודת משלוח ${esc(note.noteNumber)} נחתמה</h2><p>${esc(intro)}</p><p><a href="${documentUrl}">צפייה בתעודה החתומה</a></p></div>`,
    });
  await mail(owner, `${note.signature?.name ?? note.customerName} חתם/ה על תעודת המשלוח של ${note.customerName}.`);
  if (note.customerEmail) await mail(note.customerEmail, "תודה, מצורף העותק החתום של תעודת המשלוח.");
}
