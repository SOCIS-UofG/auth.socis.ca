import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { hashPassword } from "./passwords";

/** Older accounts can have capitals in their email. */
export function findUser(email: string) {
  return db.user.findFirst({
    where: { email: { in: [email, email.toLowerCase()] } },
    select: { id: true, name: true, email: true, password: true },
  });
}

export async function savePassword(
  id: string,
  password: string,
): Promise<void> {
  await db.user.update({
    where: { id },
    data: { password: await hashPassword(password) },
  });
}

export async function createUser(user: {
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  await db.user.create({
    data: {
      name: user.name,
      email: user.email,
      password: await hashPassword(user.password),
      // Nothing uses these two anymore, but the database wants them
      secret: randomUUID(),
      image: "",
    },
  });
}
