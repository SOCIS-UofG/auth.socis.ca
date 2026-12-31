import "server-only";
import { type NextAuthOptions, type User } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { TOO_MANY_TRIES } from "@/components/errors";
import { forgetTurns, takeTurn } from "./limits";
import { checkPassword, isOldHash } from "./passwords";
import { authOptions } from "./session";
import { findUser, savePassword } from "./users";

const MOST_TRIES = 10;
const TRY_MINUTES = 15;

async function checkSignIn(
  typedEmail: string,
  password: string,
): Promise<User | null> {
  const email = typedEmail.trim();
  const key = `signin:${email.toLowerCase()}`;

  if (!(await takeTurn({ key, most: MOST_TRIES, minutes: TRY_MINUTES }))) {
    throw new Error(TOO_MANY_TRIES);
  }

  const user = await findUser(email);
  const isRight = await checkPassword(password, user?.password ?? "");

  if (!user || !isRight) {
    return null;
  }

  await forgetTurns(key);

  if (isOldHash(user.password)) {
    await savePassword(user.id, password);
  }

  return { id: user.id, name: user.name, email: user.email };
}

export const signInOptions: NextAuthOptions = {
  ...authOptions,
  pages: { signIn: "/signin" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: (credentials) =>
        credentials?.email && credentials.password
          ? checkSignIn(credentials.email, credentials.password)
          : null,
    }),
  ],
};
