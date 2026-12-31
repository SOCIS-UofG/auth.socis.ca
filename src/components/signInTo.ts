import { signIn } from "next-auth/react";
import { type Result } from "@/ui/forms/useAction";
import { SITES } from "@/ui/sites";
import { TOO_MANY_TRIES } from "./errors";

/** Signs you in and takes you to your account. */
export async function signInTo(
  email: string,
  password: string,
): Promise<Result> {
  const answer = await signIn("credentials", {
    email,
    password,
    redirect: false,
  });

  if (answer?.ok && !answer.error) {
    window.location.assign(SITES.account);

    return {};
  }

  return {
    error:
      answer?.error === TOO_MANY_TRIES
        ? "That's a lot of tries. Give it 15 minutes."
        : "That email and password don't match.",
  };
}
