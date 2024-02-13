import NextAuth from "next-auth";
import { sha256 } from "./crypto";
import Credentials from "next-auth/providers/credentials";
import { generateUserSecret } from "./auth";
import { Prisma } from "./prisma";

const { hostname } = new URL(
  process.env.NEXTAUTH_URL ?? "http://localhost:3000"
);
const ROOT_DOMAIN = hostname
  .split(".")
  .reverse()
  .splice(0, 2)
  .reverse()
  .join(".");
const IS_SECURE = process.env.NODE_ENV !== "development";

export const handler = NextAuth({
  pages: {
    signIn: "/signin",
  },

  // work across sub domains
  cookies: {
    sessionToken: {
      name: IS_SECURE
        ? `__Secure-next-auth.session-token`
        : `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        domain: `.${ROOT_DOMAIN}`, // Note the dot
        secure: IS_SECURE,
      },
    },
  },

  callbacks: {
    async session({ session }) {
      const bearer_secret = process.env.BEARER_SECRET;
      if (!bearer_secret) {
        throw new Error("BEARER_SECRET is not defined");
      }

      if (!session.user?.email) {
        throw new Error("Failed to fetch user");
      }

      const user = await Prisma.getUserByEmail(session.user.email);

      if (!user) {
        throw new Error("Failed to fetch user");
      }

      const userSecret = await generateUserSecret(session.user.email);

      return {
        ...session,
        user: {
          ...user,
          secret: userSecret,
        },
      };
    },
  },

  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        if (!credentials?.email ?? !credentials?.password) {
          return null;
        }

        /**
         * Hash the password and validate the user's credentials
         */
        const hashedPassword = await sha256(credentials.password);
        const user = await Prisma.validateUserCredentials(
          credentials.email,
          hashedPassword
        );

        /**
         * Return the user if the credentials are valid. Do not include the password.
         */
        return user ? { ...user, password: undefined } : null;
      },
    }),
  ],
});
