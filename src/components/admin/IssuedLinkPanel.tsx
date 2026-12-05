import { X } from "lucide-react";
import { formatDateTime } from "../../lib/format";
import type { Delivery } from "../../lib/types";
import { Alert, CopyButton, ShareButton } from "../ui";

/**
 * Shown right after an invitation or reset link is issued. This is the only time the link is
 * visible: the database keeps just a hash of it.
 */
export function IssuedLinkPanel({
  kind,
  email,
  link,
  delivery,
  expiresAt,
  onDismiss,
}: {
  kind: "invitation" | "reset";
  email: string;
  link: string;
  delivery: Delivery;
  expiresAt: string;
  onDismiss: () => void;
}) {
  const what = kind === "invitation" ? "invitation" : "password reset link";
  const tone = delivery.delivered ? "success" : "warning";
  const title = delivery.delivered
    ? `${kind === "invitation" ? "Invitation" : "Reset link"} emailed to ${email}`
    : delivery.reason === "not_configured"
      ? "Email isn't set up yet, so nothing was sent"
      : `The email to ${email} didn't go through`;

  return (
    <Alert tone={tone} className="fade-in relative pr-10" title={title}>
      <p>
        {delivery.delivered
          ? `It works once and expires ${formatDateTime(expiresAt)}. You can also copy the link and text it.`
          : `Copy this ${what} and text or email it to ${email} yourself. It works once and expires ${formatDateTime(expiresAt)}.`}
      </p>
      <p className="rounded-lg bg-white/70 px-3 py-2 font-mono text-xs break-all text-navy-900">{link}</p>
      <p className="text-xs opacity-80">
        For security, this link is shown only now.{" "}
        {kind === "invitation" ? "If it gets lost, use Resend to issue a new one." : "If it gets lost, send a new one."}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <CopyButton text={link} />
        <ShareButton
          title="Furniture Source FL Sales Academy"
          text={kind === "invitation" ? "Here's your Sales Academy invitation:" : "Here's your Sales Academy password reset link:"}
          url={link}
        />
      </div>
      <button
        onClick={onDismiss}
        className="absolute top-2.5 right-2.5 rounded-lg p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100"
        aria-label="Dismiss"
      >
        <X className="size-4" />
      </button>
    </Alert>
  );
}
