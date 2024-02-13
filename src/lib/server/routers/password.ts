import { publicProcedure } from "../trpc";
import { zstring } from "../utils/zod";
import { z } from "zod";
import { verifyPasswordResetToken, generateUserSecret } from "@/lib/auth";
import { Prisma } from "@/lib/prisma";

export const passwordRouter = {
  updateUserPassword: publicProcedure
    .input(
      z.object({ email: zstring(), token: zstring(), password: zstring() })
    )
    .mutation(async ({ input }) => {
      const { email, token, password } = input;
      if (!token || !email || !password) {
        return { success: false };
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      if (!isValidToken) {
        return { success: false };
      }

      const userSecret = await generateUserSecret(email);
      await Prisma.updateUserPassword(userSecret, password).catch(() => {
        return { success: false };
      });

      return { success: true };
    }),

  verifyPasswordResetToken: publicProcedure
    .input(z.object({ email: zstring(), token: zstring() }))
    .mutation(async ({ input }) => {
      const { email, token } = input;
      if (!token || !email) {
        return { success: false };
      }

      const isValidToken = await verifyPasswordResetToken(email, token);
      return isValidToken ? { success: true } : { success: false };
    }),
};
