// Unit tests for the token, validation and email helpers the Edge Functions share.
// Run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  allowedOrigin,
  cleanName,
  escapeHtml,
  hoursFromNow,
  INVITE_TTL_HOURS,
  inviteEmail,
  inviteLink,
  isExpired,
  isValidEmail,
  isWellFormedToken,
  normalizeEmail,
  passwordProblem,
  randomToken,
  resetEmail,
  resetLink,
  sha256Hex,
} from "../supabase/functions/_shared/core.ts";

test("tokens are 256-bit, URL-safe and unique", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const t = randomToken();
    assert.match(t, /^[A-Za-z0-9_-]{43}$/);
    assert.ok(isWellFormedToken(t));
    seen.add(t);
  }
  assert.equal(seen.size, 500);
});

test("malformed tokens are rejected before any lookup", () => {
  for (const bad of ["", "abc", "x".repeat(44), "a b".repeat(15), null, 42, undefined, "../../etc/passwd"]) {
    assert.equal(isWellFormedToken(bad), false, String(bad));
  }
});

test("sha256Hex matches the known digest and the database's 64-hex check", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.match(await sha256Hex(randomToken()), /^[0-9a-f]{64}$/);
});

test("emails are normalized and validated", () => {
  assert.equal(normalizeEmail("  Jane.Doe@Example.COM "), "jane.doe@example.com");
  assert.equal(normalizeEmail(undefined), "");
  assert.ok(isValidEmail("a@b.co"));
  for (const bad of ["", "nope", "a@b", "a b@c.de", "@b.co", "a@@b.co"]) assert.equal(isValidEmail(bad), false, bad);
  assert.equal(isValidEmail(`${"a".repeat(250)}@b.co`), false);
});

test("names are cleaned", () => {
  assert.equal(cleanName("  Maria   de la\tCruz \n"), "Maria de la Cruz");
  assert.equal(cleanName("Bob\u0000\u0007"), "Bob");
  assert.equal(cleanName(123), "");
  assert.equal(cleanName("x".repeat(500)).length, 120);
});

test("password rules", () => {
  assert.equal(passwordProblem("short1"), "Use at least 10 characters.");
  assert.equal(passwordProblem(undefined), "Use at least 10 characters.");
  assert.equal(passwordProblem("onlyletters"), "Include at least one letter and one number.");
  assert.equal(passwordProblem("1234567890"), "Include at least one letter and one number.");
  assert.equal(passwordProblem("x1".repeat(40)), "Use 72 characters or fewer.");
  assert.equal(passwordProblem("jsmith2024!!", "jsmith@store.com"), "Don't include your email name in your password.");
  assert.equal(passwordProblem("Sofa-Sale-2026", "jsmith@store.com"), null);
});

test("invitations expire after 48 hours", () => {
  const start = Date.UTC(2026, 11, 5, 12, 0, 0);
  const expires = hoursFromNow(INVITE_TTL_HOURS, start);
  assert.equal(expires, "2026-12-07T12:00:00.000Z");
  assert.equal(isExpired(expires, start + 47.9 * 3_600_000), false);
  assert.equal(isExpired(expires, start + 48 * 3_600_000), true);
});

test("links keep the token in the URL fragment", () => {
  assert.equal(inviteLink("https://academy.example.com/", "TOKEN"), "https://academy.example.com/accept-invite#token=TOKEN");
  assert.equal(resetLink("https://x.github.io/app", "T"), "https://x.github.io/app/reset-password#token=T");
});

test("CORS only echoes the site, localhost or configured origins", () => {
  const site = "https://academy.example.com/sub";
  assert.equal(allowedOrigin("https://academy.example.com", site), "https://academy.example.com");
  assert.equal(allowedOrigin("http://localhost:5173", site), "http://localhost:5173");
  assert.equal(allowedOrigin("https://evil.example", site), "https://academy.example.com");
  assert.equal(allowedOrigin("https://preview.example", site, ["https://preview.example"]), "https://preview.example");
  assert.equal(allowedOrigin(null, site), "https://academy.example.com");
});

test("emails escape user-supplied text", () => {
  assert.equal(escapeHtml(`<b>"Tom" & 'Jerry'</b>`), "&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;");
  const mail = inviteEmail({
    link: "https://a.co/accept-invite#token=abc",
    fullName: "<script>alert(1)</script> Smith",
    inviterName: "Dana",
    expiresAt: "2026-12-07T17:00:00.000Z",
  });
  assert.ok(!mail.html.includes("<script>"));
  assert.ok(mail.html.includes("https://a.co/accept-invite#token=abc"));
  assert.ok(mail.text.includes("https://a.co/accept-invite#token=abc"));
  assert.ok(mail.text.includes("Dana has set up a training account"));
  assert.match(mail.subject, /Sales Academy/);
});

test("reset emails say who asked", () => {
  const self = resetEmail({ link: "L", fullName: "Ana", expiresAt: "2026-12-07T17:00:00.000Z", byAdmin: false });
  const admin = resetEmail({ link: "L", fullName: "Ana", expiresAt: "2026-12-07T17:00:00.000Z", byAdmin: true });
  assert.match(self.text, /Someone asked to reset/);
  assert.match(admin.text, /Your manager sent you a link/);
});
