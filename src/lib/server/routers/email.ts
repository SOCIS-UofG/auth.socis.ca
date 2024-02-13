import {
  generateEmailAuthorizationUrl,
  generatePasswordResetToken,
  generatePasswordResetUrl,
} from "@/lib/auth";
import { publicProcedure } from "../trpc";
import { zstring } from "../utils/zod";
import { z } from "zod";

const API_KEY = process.env.SMTP_PROVIDER_API_KEY;
const API_URL = process.env.SMTP_PROVIDER_BASE_URL + "/email/send";

/**
 * The router for the email API
 */
export const emailRouter = {
  /**
   * Send an account creation email
   *
   * This procedure sends an email to the user with a link to create an account.
   *
   * @param email The email to send the account creation link to
   * @returns Whether the email was sent successfully
   */
  sendAccountCreationEmail: publicProcedure
    .input(z.object({ email: zstring() }))
    .mutation(async ({ input }) => {
      const { email } = input;
      const baseUrl = process.env.SMTP_PROVIDER_BASE_URL;
      if (!baseUrl) {
        return { success: false };
      }

      const body = await genAccountCreationEmailBody(email);
      const response = await fetch(`${baseUrl}/email/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      return { success: response.ok };
    }),

  /**
   * Send a password reset email
   *
   * This procedure sends an email to the user with a link to reset their password.
   *
   * @param email The email to send the password reset link to
   * @returns Whether the email was sent successfully
   */
  sendPasswordResetEmail: publicProcedure
    .input(z.object({ email: zstring() }))
    .mutation(async ({ input }) => {
      const { email } = input;

      // Generate reset token
      const timeInMinutes = Math.floor(Date.now() / 1000 / 60);
      const resetToken = await generatePasswordResetToken(email, timeInMinutes);
      const resetUrl = generatePasswordResetUrl(email, resetToken);

      // Send email
      const body = genPasswordResetEmailBody(email, resetUrl);
      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify(body),
        headers: {
          "Content-Type": "application/json",
        },
      });

      return { success: response.ok };
    }),
};

/**
 * Generate the request body for the email to send (account creation)
 *
 * @param email The email to send the account creation link to
 * @returns The request body for the email
 */
async function genAccountCreationEmailBody(email: string) {
  const url = await generateEmailAuthorizationUrl(email);

  return {
    api_key: API_KEY,
    to: [`<${email}>`],
    sender: "socis@simpsonresearch.ca",
    subject: "SOCIS Account Creation",
    text_body: `Your account creation link is: ${url}\n\nThis link will expire in 10 minutes.`,
    html_body: `<p>Your account creation link is: <a href="${url}">${url}</a></p><p>This link will expire in 10 minutes.</p>`,
  };
}

/**
 * Generate the request body for the email to send (password reset)
 *
 * @param email The email to send the password reset link to
 * @param resetUrl The password reset link
 * @returns The request body for the email
 */
function genPasswordResetEmailBody(email: string, resetUrl: string) {
  return {
    api_key: API_KEY,
    to: [`<${email}>`],
    sender: "socis@simpsonresearch.ca",
    subject: "SOCIS Password Reset",
    text_body: `Your password reset link is: ${resetUrl}\n\nThis link will expire in 10 minutes.`,
    html_body: `<p>Your password reset link is: <strong>${resetUrl}</strong></p><p>This link will expire in 10 minutes.</p>`,
  };
}
