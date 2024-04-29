import { Prisma } from "@/lib/prisma";
import { publicProcedure } from "../trpc";
import { z } from "zod";
import { verifyAuthorizationToken } from "@/lib/auth";

export const authRouter = {
  /**
   * Verify the authorization token
   *
   * @param input - The input object
   * @param input.email - The email to verify
   * @param input.token - The token to verify
   * @returns Whether the token is valid
   */
  verifyAuthorizationToken: publicProcedure
    .input(z.object({ email: z.string(), token: z.string() }))
    .mutation(async ({ input }) => {
      const { email, token } = input;
      if (!email || !token) {
        throw new Error("Invalid input");
      }

      const user = await Prisma.getUserByEmailNoPassword(email);
      if (user) {
        throw new Error("User does not exist");
      }

      const result = await verifyAuthorizationToken(10, token, email);
      return result ? { valid: true } : { valid: false };
    }),
};
