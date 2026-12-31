import "server-only";
import { createHash } from "node:crypto";
import { decode, encode } from "next-auth/jwt";
import { z } from "zod";
import { SITES } from "@/ui/sites";
import { db } from "./db";

export const LINK_MINUTES = 10;

const LINK_SECONDS = LINK_MINUTES * 60;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? SITES.auth;
const STAMP_LENGTH = 16;

const PATHS = {
  signup: "/signup/verify",
  reset: "/reset-password",
} as const;

type Purpose = keyof typeof PATHS;

const contentSchema = z.object({ email: z.string(), stamp: z.string() });

type LinkContent = z.infer<typeof contentSchema>;

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET isn't set");
  }

  return secret;
}

/** The salt keeps a link from working as anything else, like a sign-in cookie. */
async function createLink(
  purpose: Purpose,
  content: LinkContent,
): Promise<string> {
  const token = await encode({
    token: content,
    secret: getSecret(),
    salt: purpose,
    maxAge: LINK_SECONDS,
  });

  return new URL(`${PATHS[purpose]}/${token}`, BASE_URL).href;
}

async function readLink(
  purpose: Purpose,
  token: string,
): Promise<LinkContent | null> {
  try {
    const content = await decode({ token, secret: getSecret(), salt: purpose });

    return contentSchema.parse(content);
  } catch {
    return null;
  }
}

/** Changes with the password, so a reset link only works once. */
function getStamp(password: string): string {
  return createHash("sha256")
    .update(password)
    .digest("hex")
    .slice(0, STAMP_LENGTH);
}

export function createSignUpLink(email: string): Promise<string> {
  return createLink("signup", { email, stamp: "" });
}

export function createResetLink(user: {
  email: string;
  password: string;
}): Promise<string> {
  return createLink("reset", {
    email: user.email,
    stamp: getStamp(user.password),
  });
}

/** The email this link was sent to, if it still works. */
export async function readSignUpLink(token: string): Promise<string | null> {
  const content = await readLink("signup", token);

  if (!content) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { email: content.email },
    select: { id: true },
  });

  return user ? null : content.email;
}

export async function readResetLink(
  token: string,
): Promise<{ id: string; email: string; password: string } | null> {
  const content = await readLink("reset", token);

  if (!content) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { email: content.email },
    select: { id: true, email: true, password: true },
  });

  return user && getStamp(user.password) === content.stamp ? user : null;
}
