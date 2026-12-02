// Which mailbox the "send by email" buttons open. Stored per browser (localStorage): the first send asks,
// afterwards it opens straight away, and the choice can be changed from the admin settings page.
export type MailProvider = "auto" | "gmail" | "outlook";

const KEY = "appelectric_mail_provider";

export const MAIL_PROVIDER_LABELS: Record<MailProvider, string> = {
  auto: "אוטומטי — לפי הגדרות הדפדפן / המחשב",
  gmail: "Gmail",
  outlook: "Outlook",
};

export function getMailProvider(): MailProvider | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "auto" || v === "gmail" || v === "outlook" ? v : null;
  } catch {
    return null;
  }
}

export function setMailProvider(provider: MailProvider | null) {
  try {
    if (provider) localStorage.setItem(KEY, provider);
    else localStorage.removeItem(KEY);
  } catch {
    // private mode / blocked storage — the chooser will simply ask again next time
  }
}

export function composeLink(provider: MailProvider, to: string, subject: string, body: string) {
  const t = encodeURIComponent(to);
  const s = encodeURIComponent(subject);
  const b = encodeURIComponent(body);
  if (provider === "gmail") return `https://mail.google.com/mail/?view=cm&fs=1&to=${t}&su=${s}&body=${b}`;
  if (provider === "outlook") return `https://outlook.live.com/mail/0/deeplink/compose?to=${t}&subject=${s}&body=${b}`;
  return `mailto:${t}?subject=${s}&body=${b}`;
}
