import { Prisma } from "@/lib/prisma";
import { publicProcedure } from "../trpc";
import { z } from "zod";
import { generateUserSecret, verifyAuthorizationToken } from "@/lib/auth";
import { genId } from "@/lib/crypto";
import config from "@/lib/config/user.config";

export const userRouter = {
  /**
   * Check if a user exists
   *
   * @param input - The input object
   * @param input.email - The email to check
   * @returns Whether the user exists
   */
  userExists: publicProcedure
    .input(z.object({ email: z.string() }))
    .mutation(async ({ input }) => {
      const { email } = input;
      if (!email) {
        return { exists: false };
      }

      const user = await Prisma.getUserByEmail(email).catch(() => {
        return { exists: false };
      });

      return user ? { exists: true } : { exists: false };
    }),

  /**
   * Create a new user
   *
   * @param input - The input object
   * @param input.user - The user to create
   */
  createUser: publicProcedure
    .input(
      z.object({
        token: z.string(),
        user: z.object({
          name: z.string(),
          email: z.string(),
          password: z.string(),
          image: z.string().optional(),
        }),
      })
    )
    .mutation(async ({ input }) => {
      const { name, email, image, password } = input.user;
      if (!name ?? !email ?? !password) {
        return { success: false, user: null };
      }

      if (!email.endsWith("@uoguelph.ca")) {
        return { success: false, user: null };
      }

      const user = await Prisma.getUserByEmail(email).catch(() => null);
      if (user) {
        return { success: false, user };
      }

      /**
       * Verify the token
       */
      const result = await verifyAuthorizationToken(10, input.token, email);
      if (!result) {
        return { success: false, user: null };
      }

      const id: string = await genId();
      const secret = await generateUserSecret(email);
      const newUser = await Prisma.createUser(
        id,
        name,
        email,
        password,
        secret,
        image ?? config.default.image
      ).catch(() => null);

      return newUser
        ? { success: true, user: newUser }
        : { success: false, user: null };
    }),
};
