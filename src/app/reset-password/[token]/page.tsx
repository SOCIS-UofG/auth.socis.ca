import { type Metadata } from "next";
import { DeadLink } from "@/components/DeadLink";
import { PasswordForm } from "@/components/PasswordForm";
import { finishReset } from "@/server/actions";
import { readResetLink } from "@/server/links";

export const metadata: Metadata = {
  title: "Set a new password",
  referrer: "no-referrer",
};

export default async function NewPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const user = await readResetLink(token);

  if (!user) {
    return <DeadLink retryHref="/reset-password" />;
  }

  return (
    <PasswordForm
      title="New password"
      submitLabel="Save it"
      email={user.email}
      onSave={finishReset.bind(null, token)}
    />
  );
}
