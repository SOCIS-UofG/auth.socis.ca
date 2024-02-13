import { Prisma } from "@/lib/prisma";
import { publicProcedure } from "../trpc";
import { zstring } from "../utils/zod";
import { z } from "zod";
import { generateUserSecret } from "@/lib/auth";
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
    .input(z.object({ email: zstring() }))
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
        user: z.object({
          name: zstring(),
          email: zstring(),
          password: zstring(),
          image: zstring().optional(),
        }),
      })
    )
    .mutation(async ({ input }) => {
      const { name, email, image, password } = input.user;
      if (!name || !email || !password) {
        return { success: false, user: null };
      }

      if (!email.endsWith("@uoguelph.ca")) {
        return { success: false, user: null };
      }

      const user = await Prisma.getUserByEmail(email).catch(() => null);
      if (user) {
        return { success: false, user };
      }

      const id: string = await genId();
      const secret = await generateUserSecret(email);
      const newUser = await Prisma.createUser(
        id,
        name,
        email,
        password,
        secret,
        image || config.default.image
      ).catch(() => null);

      return newUser
        ? { success: true, user: newUser }
        : { success: false, user: null };
    }),
};
