import Swal from "sweetalert2";
import { toWhatsappNumber } from "@/lib/utils";
import { composeLink, getMailProvider, setMailProvider, MAIL_PROVIDER_LABELS, type MailProvider } from "@/lib/mailPreference";

// Central SweetAlert2 wrapper, themed to match the site (RTL, brand colors,
// same corner radius as cards/buttons) — used everywhere the app used to
// fall back to a native alert()/confirm() or a small inline red-text notice.
const base = Swal.mixin({
  confirmButtonColor: "var(--color-brand-600)",
  cancelButtonColor: "var(--color-charcoal-400, #9c9188)",
  buttonsStyling: true,
  customClass: {
    popup: "!rounded-[1rem] !font-[inherit]",
    confirmButton: "!rounded-[0.625rem]",
    cancelButton: "!rounded-[0.625rem]",
  },
  didOpen: (popup) => {
    popup.setAttribute("dir", "rtl");
  },
});

export function showError(message: string, title = "שגיאה") {
  return base.fire({ icon: "error", title, text: message, confirmButtonText: "הבנתי" });
}

export function showSuccess(message: string, title = "בוצע בהצלחה") {
  return base.fire({ icon: "success", title, text: message, confirmButtonText: "מעולה", timer: 2500, timerProgressBar: true });
}

/** One consolidated popup listing every field that failed validation. */
export function showValidationErrors(messages: string[], title = "יש לתקן כמה שדות") {
  return base.fire({
    icon: "warning",
    title,
    html: `<ul style="text-align:start;margin:0;padding-inline-start:1.25em;display:flex;flex-direction:column;gap:.25em;">${messages
      .map((m) => `<li>${m}</li>`)
      .join("")}</ul>`,
    confirmButtonText: "הבנתי",
  });
}

/**
 * Admin-only: pops up when a new customer order is detected (see
 * components/admin/OrderNotificationBell.tsx). Unlike showSuccess it doesn't
 * auto-dismiss — it's reporting something that just happened elsewhere, not
 * confirming an action the admin took, so it should stay until acknowledged.
 * Resolves true if the admin clicked through to view the order.
 */
export async function notifyNewOrder(opts: { orderNumber: string; customerName: string; total: string }) {
  const result = await base.fire({
    icon: "info",
    title: "התקבלה הזמנה חדשה! 🛒",
    html: `<div style="text-align:start">
      <p style="margin:0 0 .25em"><b>מספר הזמנה:</b> ${opts.orderNumber}</p>
      <p style="margin:0 0 .25em"><b>לקוח:</b> ${opts.customerName}</p>
      <p style="margin:0"><b>סה"כ:</b> ${opts.total}</p>
    </div>`,
    confirmButtonText: "צפייה בהזמנה",
    showCancelButton: true,
    cancelButtonText: "סגור",
    reverseButtons: true,
  });
  return result.isConfirmed;
}

/** Admin-only: a customer just signed a delivery note. Resolves true if the admin wants to view it. */
export async function notifyDeliverySigned(opts: { noteNumber: string; customerName: string }) {
  const result = await base.fire({
    icon: "success",
    title: "תעודת משלוח נחתמה ✍️",
    text: `${opts.noteNumber} · ${opts.customerName}`,
    confirmButtonText: "צפייה בתעודה החתומה",
    showCancelButton: true,
    cancelButtonText: "סגור",
    reverseButtons: true,
  });
  return result.isConfirmed;
}

/**
 * Popup offering a choice of webmail providers to compose in, since a plain
 * mailto: link silently does nothing on a machine with no desktop mail client
 * configured (the common case once Gmail/Outlook are used via the browser).
 *
 * `pdfHref`, if given, adds a "download PDF" link (opening the PO document
 * with auto-print, see AutoPrint.tsx) so the order can be attached to
 * whichever compose window was opened. No compose link (mailto or any
 * webmail deep-link) can pre-attach a file — browsers don't allow it — so
 * this is necessarily a separate, manual step; the popup says so.
 */
export function showEmailProviderChooser(to: string, subject: string, body: string, pdfHref?: string) {
  const encodedTo = encodeURIComponent(to);
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  const composeOptions: { label: string; href: string }[] = [
    { label: "Gmail", href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodedTo}&su=${encodedSubject}&body=${encodedBody}` },
    { label: "Outlook", href: `https://outlook.live.com/mail/0/deeplink/compose?to=${encodedTo}&subject=${encodedSubject}&body=${encodedBody}` },
    { label: "אפליקציית מייל במחשב", href: `mailto:${encodedTo}?subject=${encodedSubject}&body=${encodedBody}` },
  ];
  const linkStyle =
    "display:block;padding:.7em 1em;border-radius:0.625rem;border:1px solid var(--color-sand-300,#e2cca4);text-decoration:none;color:var(--color-charcoal-900,#1c150f);font-weight:500;";
  const composeHtml = composeOptions.map((o) => `<a href="${o.href}" target="_blank" rel="noopener noreferrer" style="${linkStyle}">${o.label}</a>`).join("");
  const pdfHtml = pdfHref
    ? `<a href="${pdfHref}" target="_blank" rel="noopener noreferrer" style="${linkStyle}border-color:var(--color-brand-600,#3a701e);color:var(--color-brand-700,#2f591a);">הורדת ההזמנה כ-PDF (לצירוף ידני)</a>`
    : "";
  const note = pdfHref
    ? `<p style="margin:.8em 0 0;font-size:.75rem;color:var(--color-charcoal-500,#63533f);">דפדפנים לא מאפשרים צירוף קובץ אוטומטי להודעת מייל — הורידו את ה-PDF ואז צרפו אותו ידנית בחלון הכתיבה שנפתח.</p>`
    : "";
  return base.fire({
    title: "שליחה באמצעות",
    html: `<div style="display:flex;flex-direction:column;gap:.6em;text-align:start;">${composeHtml}${pdfHtml}</div>${note}`,
    showConfirmButton: false,
    showCloseButton: true,
  });
}

/**
 * Popup for picking who to WhatsApp a message to: any contact from `recipients`
 * (e.g. every supplier, not just the one this document was created for), or a
 * number typed in on the spot. Each pre-set recipient is a plain wa.me link;
 * the manual field needs a click handler to read its value, wired in didOpen.
 */
export function showWhatsappRecipientChooser(recipients: { label: string; whatsapp: string }[], text: string) {
  const encodedText = encodeURIComponent(text);
  const linkStyle =
    "display:block;padding:.7em 1em;border-radius:0.625rem;border:1px solid var(--color-sand-300,#e2cca4);text-decoration:none;color:var(--color-charcoal-900,#1c150f);font-weight:500;";
  const recipientsHtml = recipients
    .filter((r) => r.whatsapp.trim())
    .map((r) => `<a href="https://wa.me/${toWhatsappNumber(r.whatsapp)}?text=${encodedText}" target="_blank" rel="noopener noreferrer" style="${linkStyle}">${r.label}</a>`)
    .join("");
  return base.fire({
    title: "שליחה בוואטסאפ אל",
    html: `
      <div style="display:flex;flex-direction:column;gap:.6em;text-align:start;">
        ${recipientsHtml}
      </div>
      <div style="margin-top:1em;padding-top:1em;border-top:1px solid var(--color-sand-200,#f0e3cd);text-align:start;">
        <label style="display:block;font-size:.75rem;color:var(--color-charcoal-500,#63533f);margin-bottom:.4em;">או הזינו מספר ידנית</label>
        <div style="display:flex;gap:.5em;">
          <input id="wa-manual-number" type="tel" dir="ltr" placeholder="0501234567" style="flex:1;min-width:0;height:2.75rem;padding:0 .75em;border-radius:0.625rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;" />
          <button id="wa-manual-open" type="button" style="height:2.75rem;padding:0 1em;border-radius:0.625rem;border:none;background:var(--color-brand-600,#3a701e);color:#fff;font-weight:500;cursor:pointer;">פתיחת צ'אט</button>
        </div>
      </div>
    `,
    showConfirmButton: false,
    showCloseButton: true,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
      const input = popup.querySelector<HTMLInputElement>("#wa-manual-number");
      const button = popup.querySelector<HTMLButtonElement>("#wa-manual-open");
      const open = () => {
        const number = toWhatsappNumber(input?.value ?? "");
        if (!number) return;
        window.open(`https://wa.me/${number}?text=${encodedText}`, "_blank");
        Swal.close();
      };
      button?.addEventListener("click", open);
      input?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          open();
        }
      });
    },
  });
}

/** Replaces window.confirm() for a destructive action; resolves true if the user confirmed. */
/** Plain yes/no question. Resolves true on "yes". */
export async function confirmAction(title: string, text: string, confirmText = "כן") {
  const result = await base.fire({
    icon: "question",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: "לא",
    reverseButtons: true,
  });
  return result.isConfirmed;
}

/** Category being deleted still has products: move them to another category, delete them too, or cancel. */
export async function chooseCategoryDeleteAction(
  categoryName: string,
  productCount: number,
  targets: { id: string; name: string }[],
): Promise<{ moveToCategoryId: string } | { deleteProducts: true } | null> {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const result = await base.fire({
    icon: "warning",
    title: `בקטגוריה "${esc(categoryName)}" יש ${productCount} מוצרים`,
    html: `<p style="margin:0 0 1em;font-size:.95rem;">מה לעשות איתם לפני המחיקה?</p>
      <div style="text-align:start;display:flex;flex-direction:column;gap:.5em;">
        <label style="font-size:.8rem;color:var(--color-charcoal-500,#63533f);">להעביר את המוצרים לקטגוריה:</label>
        <select id="move-target" style="height:2.75rem;padding:0 .8em;border-radius:0.5rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;background:#fff;">
          <option value="">בחרו קטגוריה…</option>
          ${targets.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")}
        </select>
      </div>`,
    showDenyButton: true,
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: "העבר ומחק את הקטגוריה",
    denyButtonText: "מחק גם את המוצרים",
    denyButtonColor: "#dc2626",
    cancelButtonText: "ביטול",
    reverseButtons: true,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
    },
    preConfirm: () => {
      const v = (Swal.getPopup()?.querySelector("#move-target") as HTMLSelectElement | null)?.value ?? "";
      if (!v) {
        Swal.showValidationMessage("יש לבחור קטגוריית יעד");
        return false;
      }
      return v;
    },
  });
  if (result.isConfirmed) return { moveToCategoryId: result.value as string };
  if (result.isDenied) {
    const sure = await confirmDelete(`${productCount} המוצרים יימחקו לצמיתות יחד עם הקטגוריה.`, "למחוק גם את המוצרים?");
    return sure ? { deleteProducts: true } : null;
  }
  return null;
}

/** After a category is added: keep it as its own item in the main bar, or nest it under another category's menu.
 * Returns null if the popup is dismissed (the category should then not be created). */
export async function chooseMenuPlacement(
  categoryName: string,
  parents: { id: string; name: string }[],
): Promise<{ parentId: string | null } | null> {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const result = await base.fire({
    icon: "question",
    title: "איפה להציג את הקטגוריה בתפריט?",
    html: `<p style="margin:0 0 1em;font-size:.95rem;">הקטגוריה החדשה: <b>${esc(categoryName)}</b></p>
      <div style="text-align:start;display:flex;flex-direction:column;gap:.5em;">
        <label style="font-size:.8rem;color:var(--color-charcoal-500,#63533f);">לשייך כתת-תפריט תחת:</label>
        <select id="menu-parent" style="height:2.75rem;padding:0 .8em;border-radius:0.5rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;background:#fff;">
          <option value="">בחרו קטגוריה…</option>
          ${parents.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}
        </select>
      </div>`,
    showDenyButton: true,
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: "שיוך לקטגוריה",
    denyButtonText: "להשאיר בסרגל הראשי",
    cancelButtonText: "ביטול",
    denyButtonColor: "var(--color-charcoal-800, #3a3128)",
    reverseButtons: true,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
    },
    preConfirm: () => {
      const v = (Swal.getPopup()?.querySelector("#menu-parent") as HTMLSelectElement | null)?.value ?? "";
      if (!v) {
        Swal.showValidationMessage("יש לבחור קטגוריה");
        return false;
      }
      return v;
    },
  });
  if (result.isConfirmed) return { parentId: result.value as string };
  if (result.isDenied) return { parentId: null };
  return null;
}

/** Asks for the purchase cost (₪, per unit) of a product once a supplier is chosen for it. Returns null if cancelled. */
export async function promptCost(productName: string, current?: number): Promise<number | null> {
  const result = await base.fire({
    title: "מה עלות המוצר?",
    html: `<p style="margin:0 0 .8em;font-size:.9rem;">${productName.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>
      <input id="cost-input" type="number" min="0" step="any" inputmode="decimal" placeholder="עלות ליחידה (₪)" value="${current && current > 0 ? current : ""}"
        style="width:100%;height:2.75rem;padding:0 .8em;border-radius:0.5rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;text-align:center;" />`,
    showCancelButton: true,
    confirmButtonText: "שמירה",
    cancelButtonText: "ביטול",
    focusConfirm: false,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
      popup.querySelector<HTMLInputElement>("#cost-input")?.focus();
    },
    preConfirm: () => {
      const v = Number((Swal.getPopup()?.querySelector("#cost-input") as HTMLInputElement | null)?.value);
      if (!Number.isFinite(v) || v <= 0) {
        Swal.showValidationMessage("יש להזין עלות גדולה מ-0");
        return false;
      }
      return v;
    },
  });
  return result.isConfirmed ? (result.value as number) : null;
}

export async function confirmDelete(message: string, title = "לאשר מחיקה?") {
  const result = await base.fire({
    icon: "warning",
    title,
    text: message,
    showCancelButton: true,
    confirmButtonText: "כן, למחוק",
    cancelButtonText: "ביטול",
    confirmButtonColor: "#dc2626",
    reverseButtons: true,
  });
  return result.isConfirmed;
}

/** Asks which mailbox to use for email sending; resolves to the choice, or null if dismissed. */
export async function chooseMailProvider(current?: MailProvider | null): Promise<MailProvider | null> {
  const options = (Object.keys(MAIL_PROVIDER_LABELS) as MailProvider[])
    .map(
      (p) =>
        `<button type="button" data-provider="${p}" style="display:block;width:100%;text-align:start;padding:.7em 1em;border-radius:0.625rem;border:1px solid ${
          p === current ? "var(--color-brand-600,#9c7524)" : "var(--color-sand-300,#e2cca4)"
        };background:#fff;font:inherit;font-weight:500;cursor:pointer;">${MAIL_PROVIDER_LABELS[p]}</button>`,
    )
    .join("");
  let picked: MailProvider | null = null;
  await base.fire({
    title: "באיזו תיבת מייל לשלוח?",
    html: `<div style="display:flex;flex-direction:column;gap:.6em;">${options}</div><p style="margin:.9em 0 0;font-size:.75rem;color:var(--color-charcoal-500,#63533f);">הבחירה תישמר, ואפשר לשנות אותה בהגדרות.</p>`,
    showConfirmButton: false,
    showCloseButton: true,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
      popup.querySelectorAll<HTMLButtonElement>("button[data-provider]").forEach((btn) =>
        btn.addEventListener("click", () => {
          picked = btn.dataset.provider as MailProvider;
          Swal.close();
        }),
      );
    },
  });
  return picked;
}

const escapeHtml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Compose links have length limits (mailto: ~2000 chars on Windows, webmail a few thousand): a very long
 * message keeps its first lines and its closing lines (which hold the document link) and drops the middle. */
function fitBody(provider: MailProvider, to: string, subject: string, body: string) {
  const max = provider === "auto" ? 1900 : 6000;
  if (composeLink(provider, to, subject, body).length <= max) return body;
  const lines = body.split("\n");
  for (const head of [2, 1, 0]) {
    const short = [...lines.slice(0, head), "…", ...lines.slice(-3)].join("\n");
    if (composeLink(provider, to, subject, short).length <= max) return short;
  }
  return lines.slice(-2).join("\n");
}

/**
 * "Send by email": opens a confirmation popup that shows the saved mailbox (asking which one the first time),
 * the recipient and the subject. The compose window opens only when the admin presses the button inside it —
 * a real link, so browsers (Safari included) never block it as a pop-up. Resolves true once that link was used.
 */
export async function composeEmail(to: string, subject: string, body: string): Promise<boolean> {
  let provider = getMailProvider();
  for (;;) {
    if (!provider) {
      provider = await chooseMailProvider();
      if (!provider) return false;
      setMailProvider(provider);
    }
    const href = composeLink(provider, to, subject, fitBody(provider, to, subject, body));
    const hint =
      provider === "auto"
        ? "אם לא נפתחה אפליקציית מייל במחשב — החליפו ל-Gmail או Outlook."
        : "ההודעה תיפתח בלשונית חדשה, ושם נשאר רק ללחוץ שליחה.";
    let opened = false;
    let change = false;
    await base.fire({
      title: "שליחה במייל",
      html: `<div style="display:flex;flex-direction:column;gap:.8em;text-align:start;">
        <div style="font-size:.9rem;"><span style="color:#63533f;">תיבה:</span> <strong>${escapeHtml(MAIL_PROVIDER_LABELS[provider])}</strong></div>
        <div style="font-size:.9rem;"><span style="color:#63533f;">אל:</span> <bdi dir="ltr">${escapeHtml(to) || "— לא הוזן מייל, תוכלו להקליד בחלון ההודעה —"}</bdi></div>
        <div style="font-size:.9rem;"><span style="color:#63533f;">נושא:</span> ${escapeHtml(subject)}</div>
        <a id="mail-go" style="display:block;text-align:center;padding:.8em 1em;border-radius:0.625rem;background:var(--color-brand-600,#9c7524);color:#fff;font-weight:600;text-decoration:none;">פתיחת ההודעה לשליחה</a>
        <button type="button" id="mail-change" style="padding:.6em 1em;border-radius:0.625rem;border:1px solid var(--color-sand-300,#e2cca4);background:#fff;font:inherit;cursor:pointer;">החלפת תיבה</button>
        <p style="margin:0;font-size:.75rem;color:#63533f;">${hint}</p>
      </div>`,
      showConfirmButton: false,
      showCloseButton: true,
      didOpen: (popup) => {
        popup.setAttribute("dir", "rtl");
        const go = popup.querySelector<HTMLAnchorElement>("#mail-go");
        if (go) {
          go.href = href; // set as a property so the URL's & characters need no HTML escaping
          if (provider !== "auto") {
            go.target = "_blank";
            go.rel = "noopener noreferrer";
          }
          go.addEventListener("click", () => {
            opened = true;
            setTimeout(() => Swal.close(), 50);
          });
        }
        popup.querySelector("#mail-change")?.addEventListener("click", () => {
          change = true;
          Swal.close();
        });
      },
    });
    if (!change) return opened;
    const picked = await chooseMailProvider(provider);
    if (picked) {
      setMailProvider(picked);
      provider = picked;
    }
  }
}

export interface QuoteEditValues {
  items: { productName: string; price: number; quantity: number }[];
  discount?: number;
  validUntil?: string;
  notes?: string;
}

/** Edit popup for a quote: change/remove lines, add a free "שונות" line, discount, validity and notes. */
export async function promptQuoteEdit(initial: QuoteEditValues): Promise<QuoteEditValues | null> {
  const input = "height:2.5rem;padding:0 .6em;border-radius:0.5rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;min-width:0;";
  const label = "font-size:.75rem;color:var(--color-charcoal-500,#63533f);";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const row = (name: string, price: number | string, qty: number | string) =>
    `<div class="qe-row" style="display:flex;gap:.4em;align-items:center;">
      <input class="qe-name" placeholder="שם" value="${esc(String(name))}" style="${input}flex:1;" />
      <input class="qe-price" type="number" placeholder="מחיר" value="${price}" style="${input}width:6rem;" />
      <input class="qe-qty" type="number" min="1" value="${qty}" style="${input}width:4rem;" />
      <button type="button" class="qe-del" aria-label="הסרה" style="border:none;background:none;font-size:1.2rem;cursor:pointer;color:#a33;">×</button>
    </div>`;
  const btn = "padding:.45em .9em;border-radius:0.5rem;background:#fff;cursor:pointer;font:inherit;";
  const result = await base.fire({
    title: "עריכת הצעת מחיר",
    width: 640,
    html: `<div style="text-align:start;display:flex;flex-direction:column;gap:.6em;">
      <div style="${label}">שורות (שם · מחיר ליחידה · כמות)</div>
      <div id="qe-rows" style="display:flex;flex-direction:column;gap:.4em;">${initial.items.map((i) => row(i.productName, i.price, i.quantity)).join("")}</div>
      <div style="display:flex;gap:.5em;">
        <button type="button" id="qe-add" style="${btn}border:1px solid var(--color-sand-300,#e2cca4);">+ הוספת שורה</button>
        <button type="button" id="qe-misc" style="${btn}border:1px solid var(--color-brand-600,#9c7524);">+ שונות</button>
      </div>
      <label style="${label}">הנחה (₪)</label>
      <input id="qe-discount" type="number" value="${initial.discount ?? ""}" style="${input}" />
      <label style="${label}">תוקף עד</label>
      <input id="qe-valid" type="date" value="${initial.validUntil ?? ""}" style="${input}" />
      <label style="${label}">הערות</label>
      <textarea id="qe-notes" rows="3" style="padding:.5em .6em;border-radius:0.5rem;border:1px solid var(--color-sand-300,#e2cca4);font:inherit;">${esc(initial.notes ?? "")}</textarea>
    </div>`,
    showCancelButton: true,
    confirmButtonText: "שמירה",
    cancelButtonText: "ביטול",
    reverseButtons: true,
    didOpen: (popup) => {
      popup.setAttribute("dir", "rtl");
      const rows = popup.querySelector<HTMLElement>("#qe-rows")!;
      const wire = () =>
        rows.querySelectorAll<HTMLButtonElement>(".qe-del").forEach((b) => {
          b.onclick = () => b.closest(".qe-row")?.remove();
        });
      const add = (name: string) => {
        rows.insertAdjacentHTML("beforeend", row(name, "", 1));
        wire();
        rows.querySelector<HTMLInputElement>(".qe-row:last-child .qe-price")?.focus();
      };
      wire();
      popup.querySelector<HTMLButtonElement>("#qe-add")!.onclick = () => add("");
      popup.querySelector<HTMLButtonElement>("#qe-misc")!.onclick = () => add("שונות");
    },
    preConfirm: () => {
      const popup = Swal.getPopup()!;
      const items = [...popup.querySelectorAll<HTMLElement>(".qe-row")]
        .map((r) => ({
          productName: r.querySelector<HTMLInputElement>(".qe-name")!.value.trim(),
          price: Number(r.querySelector<HTMLInputElement>(".qe-price")!.value) || 0,
          quantity: Number(r.querySelector<HTMLInputElement>(".qe-qty")!.value) || 1,
        }))
        .filter((i) => i.productName);
      if (items.length === 0) {
        Swal.showValidationMessage("יש להשאיר לפחות שורה אחת עם שם");
        return false;
      }
      return {
        items,
        discount: Number(popup.querySelector<HTMLInputElement>("#qe-discount")!.value) || undefined,
        validUntil: popup.querySelector<HTMLInputElement>("#qe-valid")!.value || undefined,
        notes: popup.querySelector<HTMLTextAreaElement>("#qe-notes")!.value.trim() || undefined,
      } satisfies QuoteEditValues;
    },
  });
  return result.isConfirmed ? (result.value as QuoteEditValues) : null;
}
