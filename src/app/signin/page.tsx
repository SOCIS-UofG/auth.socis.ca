import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/SignInForm";
import { getUser } from "@/server/session";

export const metadata: Metadata = { title: "Sign in" };

interface SignInPageProps {
  searchParams: Promise<{ to?: string | string[]; state?: string | string[] }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const { to = "", state = "" } = await searchParams;
  const next = `/api/handoff?${new URLSearchParams({
    to: String(to),
    state: String(state),
  })}`;

  if (await getUser()) {
    redirect(next);
  }

  return <SignInForm next={next} />;
}
