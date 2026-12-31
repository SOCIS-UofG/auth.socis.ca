import { type Metadata } from "next";
import { EmailForm } from "@/components/EmailForm";
import { SCHOOL_EMAIL } from "@/components/rules";
import { askToSignUp } from "@/server/actions";

export const metadata: Metadata = { title: "Make an account" };

export default function SignUpPage() {
  return (
    <EmailForm
      title="Get your card"
      line={`Use your ${SCHOOL_EMAIL} email. We'll send you a link to finish.`}
      hint={`you${SCHOOL_EMAIL}`}
      sentLine="Your link's on its way. It works for 10 minutes."
      onSend={askToSignUp}
    />
  );
}
