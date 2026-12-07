import { X } from "lucide-react";
import { formatDateTime } from "../../lib/format";
import type { Delivery } from "../../lib/types";
import { Alert, CopyButton, ShareButton } from "../ui";
import { useT } from "../../i18n";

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
  const t = useT();
  const invite = kind === "invitation";
  const tone = delivery.delivered ? "success" : "warning";
  const expires = formatDateTime(expiresAt);
  const title = delivery.delivered
    ? invite
      ? t("Invitation emailed to {email}", { email })
      : t("Reset link emailed to {email}", { email })
    : delivery.reason === "not_configured"
      ? t("Email isn't set up yet, so nothing was sent")
      : t("The email to {email} didn't go through", { email });

  return (
    <Alert tone={tone} className="fade-in relative pr-10" title={title}>
      <p>
        {delivery.delivered
          ? t("It works once and expires {date}. You can also copy the link and text it.", { date: expires })
          : invite
            ? t("Copy this invitation and text or email it to {email} yourself. It works once and expires {date}.", { email, date: expires })
            : t("Copy this password reset link and text or email it to {email} yourself. It works once and expires {date}.", { email, date: expires })}
      </p>
      <p className="rounded-sm bg-white/70 px-3 py-2 font-mono text-xs break-all text-char-900">{link}</p>
      <p className="text-xs opacity-80">
        {t("For security, this link is shown only now.")}{" "}
        {invite ? t("If it gets lost, use Resend to issue a new one.") : t("If it gets lost, send a new one.")}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <CopyButton text={link} />
        <ShareButton
          title="Furniture Source FL Sales Academy"
          text={invite ? t("Here's your Sales Academy invitation:") : t("Here's your Sales Academy password reset link:")}
          url={link}
        />
      </div>
      <button
        onClick={onDismiss}
        className="absolute top-2.5 right-2.5 rounded-sm p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100"
        aria-label={t("Dismiss")}
      >
        <X className="size-4" />
      </button>
    </Alert>
  );
}
