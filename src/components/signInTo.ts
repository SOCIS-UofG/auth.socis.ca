import { signIn } from "next-auth/react";
import { type Result } from "@/ui/forms/useAction";
import { TOO_MANY_TRIES } from "./errors";

export const HANDOFF_PATH = "/api/handoff";

/** Signs you in and takes you back to the site you came from, or to your account. */
export async function signInTo(
  email: string,
  password: string,
  next = HANDOFF_PATH,
): Promise<Result> {
  const answer = await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  if (answer?.ok && !answer.error) {
    window.location.assign(next);

    return {};
  }

  return {
    error:
      answer?.error === TOO_MANY_TRIES
        ? "That's a lot of tries. Give it 15 minutes."
        : "That email and password don't match.",
  };
}
