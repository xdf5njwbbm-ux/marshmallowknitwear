// Messages that come from the database and the Edge Functions (errors, mostly) are written in English on the
// server. They're translated here when they reach the screen. Plain messages are listed with msg() so the
// translation test checks each has Spanish; messages with values in them are matched by pattern.
import { getLanguage, msg, t } from "./index";

export { t };

msg("Administrator access required");
msg("Answers must be sent as an object.");
msg("Choose an uploaded video or no video.");
msg("Choose an uploaded video, a video link, or no video.");
msg("Each answer must be text.");
msg("Finish the earlier lessons and their knowledge checks first.");
msg("Finish your welcome and introduction before starting training.");
msg("Give a reason (at least 5 characters). It is saved in the activity log.");
msg("Keep each answer under 2,000 characters.");
msg("Keep the reason under 500 characters.");
msg("Only active academy members can do that.");
msg("Only active employees can do that.");
msg("Only the display name can be changed here");
msg("Pick at least one lesson.");
msg("Pick published lessons from a single category.");
msg("Pick why retraining is needed.");
msg("Please sign in again.");
msg("Please watch the entire video to continue.");
msg("Review the questions you missed before you retake this.");
msg("Roles cannot be changed");
msg("Submit the attempt first.");
msg("That account is already the administrator.");
msg("That account is deactivated. Reactivate it first.");
msg("That answer isn't one of the options.");
msg("That assessment doesn't exist.");
msg("That attempt doesn't exist.");
msg("That category doesn't exist.");
msg("That employee doesn't exist.");
msg("That language isn't available.");
msg("That lesson doesn't exist.");
msg("That question isn't part of this attempt.");
msg("That thumbnail file name isn't valid.");
msg("That video length isn't valid.");
msg("That video position isn't valid.");
msg("The activity log cannot be edited or deleted");
msg("The administrator account cannot be deactivated");
msg("The administrator account cannot be deleted");
msg("They haven't passed this yet, so there's nothing to retake.");
msg("This assessment doesn't have enough questions yet. Let your manager know.");
msg("This assessment is waiting on store content from your manager.");
msg("This attempt was already submitted.");
msg("This attempt was closed because the training changed. Start it again.");
msg("This category is already suspended for them.");
msg("This category isn't suspended for them.");
msg("This lesson is waiting on store content from your manager.");
msg("This training hasn't been published yet.");
msg("Upload the video file first.");
msg("Use a YouTube, Vimeo or Loom link that starts with https://");
msg("You've already passed this. If your manager wants you to take it again, they'll assign a retake.");
msg("Your introduction is already submitted.");
// Edge Functions
msg("An account already exists for this email. Try signing in, or ask your manager for help.");
msg("An account already exists for this email. Try signing in.");
msg("Don't include your email name in your password.");
msg("Enter a valid email address.");
msg("Enter your name.");
msg("Include at least one letter and one number.");
msg("Missing or invalid id.");
msg("Only pending or expired invitations can be revoked.");
msg("Only the administrator can do that.");
msg("Reactivate this account before sending a reset link.");
msg("Something went wrong on our side. Please try again.");
msg("That employee no longer exists.");
msg("That invitation no longer exists.");
msg("The administrator account can't be changed here.");
msg("The request was not valid JSON.");
msg("This account is deactivated. Contact your manager.");
msg("This invitation has already been used. Sign in with your email and password.");
msg("This invitation has expired. Ask your manager to resend it.");
msg("This invitation link isn't valid. Ask your manager to send a new one.");
msg("This invitation was cancelled. Ask your manager if you still need access.");
msg("This reset link has already been used. Request a new one if you still need it.");
msg("This reset link has expired. Request a new one.");
msg("This reset link isn't valid. Request a new one.");
msg("Too many attempts. Please wait a few minutes and try again.");
msg("Unknown action.");
msg("Your session has expired. Please sign in again.");

// Messages with values in them: [English pattern, translation template using $1, $2 ...].
const PATTERNS: [RegExp, string][] = [
  [/^Answer every question before submitting \((\d+) of (\d+) answered\)\.$/, msg("Answer every question before submitting ({a} of {b} answered).")],
  [/^Answer every question before you finish \(still empty: (.+)\)\.$/, msg("Answer every question before you finish (still empty: {a}).")],
  [/^No account has the email (.+)\. Invite them first\.$/, msg("No account has the email {a}. Invite them first.")],
  [/^This invitation was already (\w+)\. Send a new invitation instead\.$/, msg("This invitation was already {a}. Send a new invitation instead.")],
  [/^Use (\d+) characters or fewer\.$/, msg("Use {a} characters or fewer.")],
  [/^Use at least (\d+) characters\.$/, msg("Use at least {a} characters.")],
];

/** A server message in the reader's language (unchanged in English, or when there's no translation for it). */
export function serverMessage(text: string): string {
  if (getLanguage() === "en") return text;
  for (const [re, template] of PATTERNS) {
    const m = re.exec(text);
    if (m) {
      const values = m.slice(1);
      // Invitation statuses read better translated too.
      const word = (v: string) => (/^[a-z]+$/.test(v) ? t(v) : v);
      return t(template, { a: word(values[0] ?? ""), b: word(values[1] ?? "") });
    }
  }
  return t(text);
}
msg("accepted");
msg("revoked");
msg("expired");
msg("pending");
