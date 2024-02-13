"use client";

import { base64decode } from "@/lib/crypto";
import { usePathname } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  MainWrapper,
  ErrorMessage,
  SuccessMessage,
  LoadingSpinnerCenter,
  LoadingSpinner,
} from "socis-components";
import { trpc } from "@/lib/trpc/client";
import Link from "next/link";

/**
 * The user interface for the sign up page.
 */
interface RegistrationUser {
  name: string;
  email: string;
  password: string;
  verification: string;
  token: string;
}

/**
 * The authentication status for the sign up page.
 */
enum AuthStatus {
  IDLE,
  LOADING,
  SUCCESS,
  ERROR,
  LOADING_TOKEN,
  INVALID_TOKEN,
  VALID_TOKEN,
}

/**
 * Sign up page.
 *
 * @returns JSX.Element
 */
export default function VerifySignUpPage(): JSX.Element {
  return <Components />;
}

/**
 * The main components for the sign up page.
 *
 * @returns JSX.Element
 */
function Components(): JSX.Element {
  const path = usePathname();

  const [status, setStatus] = useState(AuthStatus.IDLE);
  const [user, setUser] = useState<RegistrationUser>({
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
    if (status !== AuthStatus.IDLE) {
      return;
    }

    /**
     * Set the status to loading.
     */
    setStatus(AuthStatus.LOADING_TOKEN);

    /**
     * Get the encoded data from the path.
     *
     * This is so that we can verify that the user is who they say they are.
     *
     * The path is in the format of /auth/signup/verify/[data]
     */
    const data = path.split("/").pop();
    if (!data) {
      return setStatus(AuthStatus.INVALID_TOKEN); // setStatus: void
    }

    /**
     * Decode the data.
     */
    const decodedData = base64decode(data);
    if (!decodedData) {
      return setStatus(AuthStatus.INVALID_TOKEN); // setStatus: void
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
    }).then((res) => {
      if (res.success) {
        setUser({
          ...user,
          email: parsedDecodedData.email,
          token: parsedDecodedData.token,
        });

        return setStatus(AuthStatus.VALID_TOKEN);
      }

      return setStatus(AuthStatus.INVALID_TOKEN);
    });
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
    setStatus(AuthStatus.LOADING);

    /**
     * Verify that the passwords match.
     *
     * This is so that the user doesn't accidentally create an account with a
     * password they don't know.
     */
    if (user.password !== user.verification) {
      return setStatus(AuthStatus.ERROR);
    }

    /**
     * Create the user.
     *
     * If the user was created successfully, set the status to success.
     * Otherwise, set the status to error.
     */
    const res = await createUser({ user });

    res.success ? setStatus(AuthStatus.SUCCESS) : setStatus(AuthStatus.ERROR);
  }

  /**
   * If the token is valid, return a loading component.
   */
  if (status === AuthStatus.LOADING_TOKEN) {
    return <LoadingSpinnerCenter />;
  }

  /**
   * These two constants are used to determine whether to disable the submit
   * button and the inputs (invalid password or invalid auth status).
   */
  const INVALID_AUTH_STATUS =
    status === AuthStatus.LOADING || status === AuthStatus.SUCCESS;

  const INVALID_PASSWORD = user.password !== user.verification;

  /**
   * If the token is invalid, return an invalid token component.
   */
  if (status === AuthStatus.INVALID_TOKEN) {
    return (
      <MainWrapper className="w-full gap-2">
        <h1 className="my-7 text-6xl font-thin uppercase text-white">
          INVALID TOKEN
        </h1>
        <ErrorMessage>
          The token provided is invalid or has expired.
        </ErrorMessage>
        <Link
          className="btn mt-2 rounded-lg border border-emerald-500 bg-primary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50"
          href="/auth/signup"
        >
          Sign up
        </Link>
      </MainWrapper>
    );
  }

  /**
   * Return the main components for the sign up page.
   */
  return (
    <MainWrapper className="w-full gap-2">
      <form
        className="flex w-[30rem] flex-col gap-3 rounded-lg border border-secondary p-16"
        onSubmit={async (e) => await onSubmit(e)}
      >
        <h1 className="mb-2 text-4xl font-thin tracking-wider text-white">
          SIGN UP
        </h1>

        <input
          className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          value={user.email}
          disabled={true}
        />

        <input
          className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          placeholder="Name"
          type="text"
          value={user.name}
          disabled={INVALID_AUTH_STATUS}
          onChange={(e) => setUser({ ...user, name: e.target.value })}
        />

        <input
          className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          placeholder="Password"
          type="password"
          value={user.password}
          disabled={INVALID_AUTH_STATUS}
          onChange={(e) => setUser({ ...user, password: e.target.value })}
        />

        <input
          className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          placeholder="Verify Password"
          type="password"
          value={user.verification}
          onChange={(e) => setUser({ ...user, verification: e.target.value })}
          disabled={INVALID_AUTH_STATUS}
        />

        {/* The submission button */}
        <button
          disabled={INVALID_AUTH_STATUS || INVALID_PASSWORD}
          className="btn mt-2 flex flex-col items-center justify-center rounded-lg border border-emerald-500 bg-primary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50 disabled:opacity-50"
        >
          {status === AuthStatus.LOADING ? (
            <LoadingSpinner className="h-5 w-5" />
          ) : (
            <p>Sign up</p>
          )}
        </button>

        {/* If the inputted passwords don't match, return an error */}
        {INVALID_PASSWORD && (
          <ErrorMessage>Passwords do not match.</ErrorMessage>
        )}

        {/* The sign up was a success - they can now sign in */}
        {status === AuthStatus.SUCCESS && (
          <SuccessMessage>
            Your account has been created.{" "}
            <a href="/signin" className="underline hover:text-green-600">
              Sign in
            </a>
          </SuccessMessage>
        )}

        {/* An error has occurred - most likely an internal error */}
        <ErrorMessage>
          {status === AuthStatus.ERROR &&
            "Something went wrong. Please try again."}
        </ErrorMessage>
      </form>
    </MainWrapper>
  );
}
