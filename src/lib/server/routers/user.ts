import { Prisma } from "@/lib/prisma";
import { publicProcedure } from "../trpc";
import { z } from "zod";
import { generateUserSecret, verifyAuthorizationToken } from "@/lib/auth";
import config from "@/lib/config/user.config";
import { v4 as uuidv4 } from "uuid";
import { type User } from "next-auth";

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

      const user = await Prisma.getUserByEmailNoPassword(email);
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
        throw new Error("Invalid input");
      }

      if (!email.endsWith("@uoguelph.ca")) {
        throw new Error("Invalid email");
      }

      const user = await Prisma.getUserByEmailNoPassword(email);
      if (user) {
        throw new Error("User already exists");
      }

      /**
       * Verify the token
       */
      const result = await verifyAuthorizationToken(10, input.token, email);
      if (!result) {
        throw new Error("Invalid token");
      }

      const id: string = uuidv4();
      const secret = await generateUserSecret(email);
      const newUser = await Prisma.createUser({
        id,
        name,
        email,
        secret,
        password,
        image: image ?? config.default.image,
      } as User);

      if (!newUser) {
        throw new Error("Failed to create user");
      }

      return { user: newUser };
    }),
};
