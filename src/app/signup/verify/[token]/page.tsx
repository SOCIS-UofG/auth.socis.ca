import { type Metadata } from "next";
import { DeadLink } from "@/components/DeadLink";
import { PasswordForm } from "@/components/PasswordForm";
import { finishSignUp } from "@/server/actions";
import { readSignUpLink } from "@/server/links";

export const metadata: Metadata = {
  title: "Make an account",
  referrer: "no-referrer",
};

export default async function VerifyPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const email = await readSignUpLink(token);

  if (!email) {
    return <DeadLink retryHref="/signup" />;
  }

  return (
    <PasswordForm
      title="Almost done"
      submitLabel="Make my account"
      email={email}
      hasName
      onSave={finishSignUp.bind(null, token)}
    />
  );
}
