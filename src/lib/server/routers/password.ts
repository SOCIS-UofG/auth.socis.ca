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
        return { success: false, user: null };
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      if (!isValidToken) {
        return { success: false, user: null };
      }

      const userSecret = await generateUserSecret(email);
      const user = await Prisma.updateUserPassword(userSecret, password);
      if (!user) {
        return { success: false, user: null };
      }
      return { success: true, user };
    }),

  verifyPasswordResetToken: publicProcedure
    .input(z.object({ email: z.string(), token: z.string() }))
    .mutation(async ({ input }) => {
      const { email, token } = input;
      if (!token || !email) {
        return { success: false };
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      return isValidToken ? { success: true } : { success: false };
    }),
};
