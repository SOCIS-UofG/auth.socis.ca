import { publicProcedure } from "../trpc";
import { z } from "zod";
import { verifyPasswordResetToken, generateUserSecret } from "@/lib/auth";
import { Prisma } from "@/lib/prisma";

export const passwordRouter = {
  updateUserPassword: publicProcedure
    .input(
      z.object({ email: z.string(), token: z.string(), password: z.string() })
    )
    .mutation(async ({ input }) => {
      const { email, token, password } = input;
      if (!token || !email || !password) {
        throw new Error("Invalid input");
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      if (!isValidToken) {
        throw new Error("Invalid token");
      }

      const userSecret = await generateUserSecret(email);
      const user = await Prisma.updateUserPassword(userSecret, password);
      if (!user) {
        throw new Error("Failed to update password");
      }

      return { user };
    }),

  verifyPasswordResetToken: publicProcedure
    .input(z.object({ email: z.string(), token: z.string() }))
    .mutation(async ({ input }) => {
      const { email, token } = input;
      if (!token || !email) {
        throw new Error("Invalid input");
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      return isValidToken ? { valid: true } : { valid: false };
    }),
};
