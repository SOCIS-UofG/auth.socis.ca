import "server-only";
import { SITES } from "@/ui/sites";
import { LINK_MINUTES } from "./links";
import { takeTurn } from "./limits";

const SENDER = "SOCIS <socis@simpsonresearch.ca>";
const PATIENCE = 10_000;
const HOUR = 60;

/** SMTP2GO lets us send this many an hour. */
const MOST_EMAILS = 30;
const MOST_FOR_ONE_PERSON = 3;

/** Problems we tell people about. */
export class EmailError extends Error {}

interface Email {
  to: string;
  subject: string;
  text: string;
  link: string;
  button: string;
}

async function checkLimits(to: string): Promise<void> {
  const canGetMore = await takeTurn({
    key: `email:${to}`,
    most: MOST_FOR_ONE_PERSON,
    minutes: HOUR,
  });

  if (!canGetMore) {
    throw new EmailError(
      "We've already sent you a few. Check your spam, or try again in an hour.",
    );
  }

  const canSendMore = await takeTurn({
    key: "emails",
    most: MOST_EMAILS,
    minutes: HOUR,
  });

  if (!canSendMore) {
    throw new EmailError(
      "We can't send more emails right now. Try again in an hour.",
    );
  }
}

async function send({ to, subject, text, link, button }: Email): Promise<void> {
  await checkLimits(to);

  const response = await fetch(
    `${process.env.SMTP_PROVIDER_BASE_URL}/email/send`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(PATIENCE),
      body: JSON.stringify({
        api_key: process.env.SMTP_PROVIDER_API_KEY,
        sender: SENDER,
        to: [`<${to}>`],
        subject,
        text_body: `${text}\n\n${link}`,
        html_body: `<p>${text}</p><p><a href="${link}">${button}</a></p>`,
      }),
    },
  );
  const answer = (await response.json()) as { data?: { succeeded?: number } };

  if (!response.ok || !answer.data?.succeeded) {
    throw new Error(`SMTP2GO answered with ${response.status}`);
  }
}

export function sendSignUpEmail(to: string, link: string): Promise<void> {
  return send({
    to,
    subject: "Finish making your SOCIS account",
    text: `Here's your link. It works for ${LINK_MINUTES} minutes. If this wasn't you, you can ignore it.`,
    link,
    button: "Make my account",
  });
}

/** Goes to people who sign up twice. The page itself never says who has an account. */
export function sendExistingAccountEmail(to: string): Promise<void> {
  return send({
    to,
    subject: "You've already got a SOCIS account",
    text: "Somebody tried to sign up with your email, but you've already got an account. If you forgot your password, you can set a new one.",
    link: `${SITES.auth}/reset-password`,
    button: "Set a new password",
  });
}

export function sendResetEmail(to: string, link: string): Promise<void> {
  return send({
    to,
    subject: "Set a new SOCIS password",
    text: `Here's your link. It works for ${LINK_MINUTES} minutes. If this wasn't you, you can ignore it.`,
    link,
    button: "Set a new password",
  });
}
