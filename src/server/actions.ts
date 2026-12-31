"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  LONGEST_EMAIL,
  LONGEST_NAME,
  LONGEST_PASSWORD,
  SCHOOL_EMAIL,
  SHORTEST_PASSWORD,
} from "@/components/rules";
import { type Result } from "@/ui/forms/useAction";
import { db } from "./db";
import {
  EmailError,
  sendExistingAccountEmail,
  sendResetEmail,
  sendSignUpEmail,
} from "./emails";
import {
  createResetLink,
  createSignUpLink,
  readResetLink,
  readSignUpLink,
} from "./links";
import { hashPassword } from "./passwords";
import { createUser, findUser } from "./users";

const SENT: Result = { message: "sent" };
const DONE: Result = { message: "done" };
const EXPIRED: Result = {
  error: "This link doesn't work anymore. Get a new one.",
};

/** Prisma's code for a value that has to be unique and isn't. */
const ALREADY_THERE = "P2002";

const emailSchema = z
  .string()
  .trim()
  .max(LONGEST_EMAIL, "That email's too long.")
  .pipe(z.email("That's not an email."));

const schoolEmailSchema = emailSchema
  .transform((email) => email.toLowerCase())
  .refine(
    (email) => email.endsWith(SCHOOL_EMAIL),
    `Use your ${SCHOOL_EMAIL} email.`,
  );

const passwordSchema = z
  .string()
  .min(SHORTEST_PASSWORD, `Use at least ${SHORTEST_PASSWORD} characters.`)
  .max(LONGEST_PASSWORD, "That password's too long.");

const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "You need a name.")
    .max(LONGEST_NAME, "That name's too long."),
  password: passwordSchema,
});

function getFirstError({ issues }: z.ZodError): Result {
  return { error: issues[0].message };
}

async function trySending(send: () => Promise<void>): Promise<Result> {
  try {
    await send();

    return SENT;
  } catch (error) {
    if (error instanceof EmailError) {
      return { error: error.message };
    }

    throw error;
  }
}

export async function askToSignUp(form: FormData): Promise<Result> {
  const parsed = schoolEmailSchema.safeParse(form.get("email"));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const email = parsed.data;
  const user = await findUser(email);

  return trySending(async () =>
    user
      ? sendExistingAccountEmail(email)
      : sendSignUpEmail(email, await createSignUpLink(email)),
  );
}

export async function finishSignUp(
  token: string,
  form: FormData,
): Promise<Result> {
  const parsed = accountSchema.safeParse(Object.fromEntries(form));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const email = await readSignUpLink(String(token));

  if (!email) {
    return EXPIRED;
  }

  try {
    await createUser({ ...parsed.data, email });
  } catch (error) {
    const isTaken =
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === ALREADY_THERE;

    if (isTaken) {
      return EXPIRED;
    }

    throw error;
  }

  return DONE;
}

export async function askToReset(form: FormData): Promise<Result> {
  const parsed = emailSchema.safeParse(form.get("email"));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const user = await findUser(parsed.data);

  if (!user) {
    return SENT;
  }

  return trySending(async () =>
    sendResetEmail(user.email, await createResetLink(user)),
  );
}

export async function finishReset(
  token: string,
  form: FormData,
): Promise<Result> {
  const parsed = passwordSchema.safeParse(form.get("password"));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const user = await readResetLink(String(token));

  if (!user) {
    return EXPIRED;
  }

  // Only if the password is still the old one, so the link can't be used twice at once
  const { count } = await db.user.updateMany({
    where: { id: user.id, password: user.password },
    data: { password: await hashPassword(parsed.data) },
  });

  return count === 0 ? EXPIRED : DONE;
}
