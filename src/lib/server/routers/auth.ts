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
        return { success: false };
      }

      const user = await Prisma.getUserByEmail(email).catch(() => {
        return { success: false };
      });

      if (user) {
        return { success: false };
      }

      const result = await verifyAuthorizationToken(10, token, email);
      return result ? { success: true } : { success: false };
    }),
};
