import { type Metadata, type Viewport } from "next";
import { type ReactNode } from "react";
import { getUser } from "@/server/session";
import { Shell } from "@/ui/Shell";
import { SITES } from "@/ui/sites";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export const metadata: Metadata = {
  metadataBase: new URL(SITES.auth),
  title: { default: "Sign in | SOCIS", template: "%s | SOCIS" },
  description: "Sign in to SOCIS, or make an account.",
  openGraph: { siteName: "SOCIS", type: "website" },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getUser();

  return (
    <Shell site="auth" isSignedIn={user !== null}>
      {children}
    </Shell>
  );
}
