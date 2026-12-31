import { type Metadata } from "next";
import { EmailForm } from "@/components/EmailForm";
import { askToReset } from "@/server/actions";

export const metadata: Metadata = { title: "Forgot your password" };

export default function ResetPage() {
  return (
    <EmailForm
      title="It happens"
      line="We'll email you a link to set a new password."
      sentLine="If there's an account with that email, the link's on its way. It works for 10 minutes."
      onSend={askToReset}
    />
  );
}
