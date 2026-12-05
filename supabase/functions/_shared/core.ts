// Pure helpers shared by the Edge Functions. No Deno- or Supabase-specific imports here,
// so the same file is unit-tested with Node (see tests/core.test.ts).

export const ACADEMY_NAME = "Furniture Source FL Sales Academy";
export const INVITE_TTL_HOURS = 48;
export const SELF_RESET_TTL_MINUTES = 60;
export const ADMIN_RESET_TTL_HOURS = 24;
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 72; // bcrypt ignores anything past 72 bytes

/** 256 random bits, URL-safe. This is what goes in the link; only its hash is stored. */
export function randomToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function isWellFormedToken(token: unknown): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length >= 3 && email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}

/** Trims, collapses spaces and strips control characters. Max 120 characters. */
export function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 120);
}

/** Returns an error sentence, or null when the password is acceptable. */
export function passwordProblem(password: unknown, email = ""): string | null {
  if (typeof password !== "string" || password.length < PASSWORD_MIN) {
    return `Use at least ${PASSWORD_MIN} characters.`;
  }
  if (new TextEncoder().encode(password).length > PASSWORD_MAX) {
    return `Use ${PASSWORD_MAX} characters or fewer.`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Include at least one letter and one number.";
  }
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && password.toLowerCase().includes(local)) {
    return "Don't include your email name in your password.";
  }
  return null;
}

export function hoursFromNow(hours: number, from = Date.now()): string {
  return new Date(from + hours * 3_600_000).toISOString();
}

export function isExpired(iso: string, now = Date.now()): boolean {
  return new Date(iso).getTime() <= now;
}

/** Links carry the token in the #fragment so it never reaches a web server's logs. */
export function inviteLink(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/accept-invite#token=${token}`;
}

export function resetLink(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/reset-password#token=${token}`;
}

/** CORS: echo the caller's origin only if it's the site itself or a local dev server. */
export function allowedOrigin(origin: string | null, siteUrl: string, extraOrigins: string[] = []): string {
  let site = "";
  try {
    site = new URL(siteUrl).origin;
  } catch {
    site = "";
  }
  if (!origin) return site || "*";
  if (origin === site) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return extraOrigins.includes(origin) ? origin : site || "*";
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (ch) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!,
  );
}

function formatExpiry(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

type Email = { subject: string; html: string; text: string };

function layout(heading: string, body: string, button: { href: string; label: string }, footer: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f3f5f9;font-family:Helvetica,Arial,sans-serif;color:#0b1f3a">
<div style="max-width:560px;margin:0 auto;padding:28px 16px">
  <div style="background:#0b1f3a;border-radius:14px 14px 0 0;padding:22px 24px">
    <div style="color:#ffffff;font-size:13px;letter-spacing:3px;font-weight:bold">FURNITURE SOURCE FL</div>
    <div style="color:#e8b931;font-size:20px;font-family:Georgia,serif;margin-top:2px">Sales Academy</div>
  </div>
  <div style="background:#ffffff;border-radius:0 0 14px 14px;padding:26px 24px">
    <h1 style="font-size:22px;margin:0 0 14px;font-family:Georgia,serif;font-weight:normal">${heading}</h1>
    ${body}
    <p style="margin:26px 0"><a href="${escapeHtml(button.href)}" style="display:inline-block;background:#e8b931;color:#0b1f3a;text-decoration:none;padding:13px 24px;border-radius:10px;font-weight:bold">${escapeHtml(button.label)}</a></p>
    <p style="font-size:13px;color:#5b6b82;line-height:1.5">If the button doesn't work, copy this link into your browser:<br><span style="word-break:break-all">${escapeHtml(button.href)}</span></p>
    <p style="font-size:13px;color:#5b6b82;line-height:1.5;margin-top:20px">${footer}</p>
  </div>
</div></body></html>`;
}

export function inviteEmail(opts: { link: string; fullName: string; inviterName: string; expiresAt: string }): Email {
  const hello = opts.fullName ? `Hi ${opts.fullName.split(" ")[0]},` : "Hi,";
  const inviter = opts.inviterName || "Your manager";
  const expires = formatExpiry(opts.expiresAt);
  const subject = `You're invited to the ${ACADEMY_NAME}`;
  const html = layout(
    "You're invited to the Sales Academy",
    `<p style="line-height:1.6;margin:0 0 12px">${escapeHtml(hello)}</p>
     <p style="line-height:1.6;margin:0 0 12px">${escapeHtml(inviter)} has set up a training account for you. Create your password to start your lessons, quizzes and certification.</p>
     <p style="line-height:1.6;margin:0">This invitation works once and expires <b>${escapeHtml(expires)}</b>.</p>`,
    { href: opts.link, label: "Create my password" },
    "Didn't expect this email? You can ignore it. No account is created unless you open the link and set a password.",
  );
  const text = `${hello}\n\n${inviter} has set up a training account for you at the ${ACADEMY_NAME}.\n\nCreate your password here (works once, expires ${expires}):\n${opts.link}\n\nDidn't expect this email? You can ignore it.`;
  return { subject, html, text };
}

export function resetEmail(opts: { link: string; fullName: string; expiresAt: string; byAdmin: boolean }): Email {
  const hello = opts.fullName ? `Hi ${opts.fullName.split(" ")[0]},` : "Hi,";
  const expires = formatExpiry(opts.expiresAt);
  const why = opts.byAdmin
    ? "Your manager sent you a link to set a new password for your Sales Academy account."
    : "Someone asked to reset the password for your Sales Academy account.";
  const subject = "Reset your Sales Academy password";
  const html = layout(
    "Set a new password",
    `<p style="line-height:1.6;margin:0 0 12px">${escapeHtml(hello)}</p>
     <p style="line-height:1.6;margin:0 0 12px">${escapeHtml(why)}</p>
     <p style="line-height:1.6;margin:0">The link works once and expires <b>${escapeHtml(expires)}</b>.</p>`,
    { href: opts.link, label: "Set new password" },
    "If you didn't ask for this, ignore this email. Your password stays the same.",
  );
  const text = `${hello}\n\n${why}\n\nSet a new password (works once, expires ${expires}):\n${opts.link}\n\nIf you didn't ask for this, ignore this email.`;
  return { subject, html, text };
}
