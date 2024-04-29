"use client";

import { base64decode } from "@/lib/crypto";
import { usePathname } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { trpc } from "@/lib/trpc/client";
import Link from "next/link";
import { type TokenStatus } from "@/types/global/status";
import Navbar from "@/components/ui/global/Navbar";
import MainWrapper from "@/components/ui/global/MainWrapper";
import { Button, Input, NextUIProvider, Spinner } from "@nextui-org/react";
import CustomCursor from "@/components/ui/global/CustomCursor";
import { BrowserView } from "react-device-detect";
import config from "@/lib/config/user.config";

/**
 * The user interface for the sign up page.
 */
interface RegUser {
  name: string;
  email: string;
  password: string;
  verification: string;
  token: string;
}

/**
 * Sign up page.
 *
 * @returns JSX.Element
 */
export default function VerifySignUpPage(): JSX.Element {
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
 * The main components for the sign up page.
 *
 * @returns JSX.Element
 */
function Components(): JSX.Element {
  const path = usePathname();

  const [status, setStatus] = useState<TokenStatus | "loading_token">("idle");
  const [user, setUser] = useState<RegUser>({
    name: "",
    email: "",
    password: "",
    verification: "",
    token: "",
  });

  const { mutateAsync: createUser } = trpc.createUser.useMutation();
  const { mutateAsync: isValidToken } =
    trpc.verifyAuthorizationToken.useMutation();

  useEffect(() => {
    /**
     * If the status is not idle, then return.
     */
    if (status !== "idle") {
      return;
    }

    /**
     * Set the status to loading.
     */
    setStatus("loading_token");

    /**
     * Get the encoded data from the path.
     *
     * This is so that we can verify that the user is who they say they are.
     *
     * The path is in the format of /auth/signup/verify/[data]
     */
    const data = path.split("/").pop();
    if (!data) {
      return setStatus("invalid_token"); // setStatus: void
    }

    /**
     * Decode the data.
     */
    const decodedData = base64decode(data);
    if (!decodedData) {
      return setStatus("invalid_token"); // setStatus: void
    }

    /**
     * Parse the decoded data.
     */
    const parsedDecodedData = JSON.parse(decodedData);

    /**
     * Check if the provided token was create in the past 10 minutes
     */
    isValidToken({
      email: parsedDecodedData.email,
      token: parsedDecodedData.token,
    })
      .then((res) => {
        if (res.valid) {
          setUser({
            ...user,
            email: parsedDecodedData.email,
            token: parsedDecodedData.token,
          });

          return setStatus("valid_token");
        }

        setStatus("invalid_token");
      })
      .catch(() => setStatus("error"));
  }, [isValidToken, path, status, user]);

  /**
   * When the user submits the form, create the user.
   *
   * @param e The form event.
   * @returns Promise<void>
   */
  async function onSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    /**
     * Prevent the default form submission.
     */
    e.preventDefault();

    /**
     * Set the status to loading.
     */
    setStatus("loading");

    /**
     * Verify that the passwords match.
     *
     * This is so that the user doesn't accidentally create an account with a
     * password they don't know.
     */
    if (user.password !== user.verification) {
      return setStatus("error");
    }

    /**
     * Create the user.
     *
     * If the user was created successfully, set the status to success.
     * Otherwise, set the status to error.
     */
    await createUser({ token: user.token, user })
      .then((res) => {
        res.user ? setStatus("success") : setStatus("error");
      })
      .catch(() => setStatus("error"));
  }

  /**
   * If the token is valid, return a loading component.
   */
  if (status === "loading_token") {
    return (
      <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
        <Spinner color="primary" size="lg" />
      </MainWrapper>
    );
  }

  /**
   * These two constants are used to determine whether to disable the submit
   * button and the inputs (invalid password or invalid auth status).
   */
  const DISABLED_INPUTS = status === "success" || status === "loading";
  const INVALID_PASSWORD = user.password !== user.verification;

  /**
   * If the token is invalid, return an invalid token component.
   */
  if (status === "invalid_token") {
    return (
      <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
        <h1 className="text-6xl font-thin uppercase text-white">
          INVALID TOKEN
        </h1>
        <p className="text-lg font-thin text-white">
          The token you provided is invalid. Please try again.
        </p>
        <Button color="primary" className="w-full" as={Link} href="/signup">
          Sign up (try again)
        </Button>
      </MainWrapper>
    );
  }

  /**
   * Return the main components for the sign up page.
   */
  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <form
        className="flex w-full max-w-lg flex-col gap-3 rounded-xl border border-neutral-700/50 p-16"
        onSubmit={async (e) => await onSubmit(e)}
      >
        <div className="flex flex-col items-start justify-start gap-2">
          <h1 className="mb-2 text-4xl font-normal tracking-wider text-white">
            Sign up
          </h1>
          <p className="text-sm font-thin text-white">
            Finish creating your account.
          </p>
        </div>

        <Input
          className="w-full disabled:opacity-50"
          label="Email"
          placeholder="Email"
          value={user.email}
          disabled={true}
        />

        <Input
          className="w-full disabled:opacity-50"
          label="Name"
          placeholder="Name"
          type="text"
          maxLength={config.max.name}
          minLength={config.min.name}
          value={user.name}
          disabled={DISABLED_INPUTS}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
        />

        <Input
          className="w-full disabled:opacity-50"
          label="Password"
          placeholder="Password"
          type="password"
          maxLength={config.max.password}
          minLength={config.min.password}
          value={user.password}
          disabled={DISABLED_INPUTS}
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />

        <Input
          className="w-full disabled:opacity-50"
          label="Verify Password"
          placeholder="Verify Password"
          type="password"
          maxLength={config.max.password}
          minLength={config.min.password}
          value={user.verification}
          disabled={DISABLED_INPUTS}
          onChange={(e) => setUser({ ...user, verification: e.target.value })}
        />

        {/* The submission button */}
        <Button
          disabled={DISABLED_INPUTS || INVALID_PASSWORD}
          color="primary"
          className="w-full disabled:opacity-50"
          type="submit"
        >
          {status === "loading" ? (
            <Spinner color="white" size="sm" />
          ) : (
            "Sign up"
          )}
        </Button>

        {/* If the inputted passwords don't match, return an error */}
        {INVALID_PASSWORD && (
          <p className="w-full text-red-500">Passwords do not match.</p>
        )}

        {/* The sign up was a success - they can now sign in */}
        {status === "success" && (
          <p className="w-full text-primary">
            Your account has been created.{" "}
            <a href="/signin" className="underline hover:text-green-600">
              Sign in
            </a>
          </p>
        )}

        {/* An error has occurred - most likely an internal error */}
        {status === "error" && (
          <p className="w-full text-red-500">An error occurred</p>
        )}
      </form>
    </MainWrapper>
  );
}
