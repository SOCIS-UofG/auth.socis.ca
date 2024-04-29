"use client";

import { type FormEvent, useState } from "react";
import { BrowserView } from "react-device-detect";
import { trpc } from "@/lib/trpc/client";
import { type AuthStatus } from "@/types/global/status";
import Navbar from "@/components/ui/global/Navbar";
import CustomCursor from "@/components/ui/global/CustomCursor";
import { Button, Input, NextUIProvider, Spinner } from "@nextui-org/react";
import MainWrapper from "@/components/ui/global/MainWrapper";

/**
 * The sign up page.
 *
 * @returns JSX.Element
 */
export default function SignUpPage(): JSX.Element {
  return (
    <NextUIProvider>
      <Navbar />

      <BrowserView>
        <CustomCursor />
      </BrowserView>

      <Components />
    </NextUIProvider>
  );
}

/**
 * The sign up page components.
 *
 * @returns JSX.Element
 */
function Components(): JSX.Element {
  // States for email and password
  const [email, setEmail] = useState<string>("");
  const [status, setStatus] = useState<AuthStatus | "user_exists">("idle");

  const { mutateAsync: sendEmail } =
    trpc.sendAccountCreationEmail.useMutation();
  const { mutateAsync: userExists } = trpc.userExists.useMutation();

  // onSubmit function
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setStatus("loading");

    if (!email.endsWith("@uoguelph.ca")) {
      return setStatus("invalid_credentials");
    }

    // Check if the user already exists
    await userExists({ email })
      .then((res) => {
        if (res.exists) {
          setStatus("user_exists");
        }
      })
      .catch(() => setStatus("error"));

    await sendEmail({ email })
      .then((res) => {
        res.success ? setStatus("success") : setStatus("error");
      })
      .catch(() => setStatus("error"));
  };

  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <form
        className="flex w-full max-w-lg flex-col gap-3 rounded-xl border border-neutral-700/50 p-16"
        onSubmit={onSubmit}
      >
        <h1 className="text-4xl font-normal tracking-wider text-white">
          Exec. Sign up
        </h1>
        <p className="mb-2 text-sm font-thin text-white">
          Use your @uoguelph.ca email to create an account.
        </p>

        <Input
          className="w-full disabled:opacity-50"
          label="Email"
          placeholder="Email"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          disabled={status === "loading" || status === "success"}
        />
        <Button
          className="w-full disabled:opacity-50"
          type="submit"
          color="primary"
          disabled={status === "loading" || status === "success"}
        >
          {status === "loading" ? (
            <Spinner size="sm" color="white" />
          ) : (
            "Sign up"
          )}
        </Button>

        {/* The sign up was a success - they must check their email for verification */}
        {status === "success" && (
          <p className="w-full text-primary">
            An email has been sent to {email}. Check your inbox for a link to
            create your account.
          </p>
        )}

        {/* An error has occurred - most likely an internal error */}
        {status === "error" && (
          <p className="w-full text-red-500">
            An error occurred while sending the email. Please try again.
          </p>
        )}

        {/* The email provided is invalid */}
        {status === "invalid_credentials" && (
          <p className="w-full text-red-500">
            Invalid email. Please use your @uoguelph.ca email.
          </p>
        )}

        {/* The user already exists - they must sign in to continue */}
        {status === "user_exists" && (
          <p className="w-full text-white">
            An user with this email already exists.{" "}
            <a href="/signin" className="text-primary hover:underline">
              Sign in
            </a>
            .
          </p>
        )}
      </form>
    </MainWrapper>
  );
}
