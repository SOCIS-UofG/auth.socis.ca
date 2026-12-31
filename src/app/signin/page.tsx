import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/SignInForm";
import { getUser } from "@/server/session";
import { SITES } from "@/ui/sites";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage() {
  if (await getUser()) {
    redirect(SITES.account);
  }

  return <SignInForm />;
}
