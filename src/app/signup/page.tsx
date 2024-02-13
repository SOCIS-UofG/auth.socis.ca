"use client";

import { FormEvent, useState } from "react";
import { BrowserView } from "react-device-detect";
import {
  CustomCursor,
  MainWrapper,
  ErrorMessage,
  SuccessMessage,
  LoadingSpinner,
  Navbar,
} from "socis-components";
import { trpc } from "../_trpc/client";

/**
 * The sign up status.
 */
export enum SignUpStatus {
  IDLE,
  SUCCESS,
  ERROR,
  USER_EXISTS,
  LOADING,
  INVALID_EMAIL,
}

/**
 * The login page.
 *
 * @returns JSX.Element
 */
export default function LoginPage(): JSX.Element {
  return (
    <>
      <Navbar />

      <BrowserView>
        <CustomCursor />
      </BrowserView>

      <MainWrapper>
        <Components />
      </MainWrapper>
    </>
  );
}

function Components(): JSX.Element {
  // States for email and password
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(SignUpStatus.IDLE);

  const { mutateAsync: sendEmail } =
    trpc.sendAccountCreationEmail.useMutation();
  const { mutateAsync: userExists } = trpc.userExists.useMutation();

  // onSubmit function
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setStatus(SignUpStatus.LOADING);

    if (!email.endsWith("@uoguelph.ca")) {
      return setStatus(SignUpStatus.INVALID_EMAIL);
    }

    // Check if the user already exists
    const userResponse = await userExists({ email });
    if (userResponse.exists) {
      return setStatus(SignUpStatus.USER_EXISTS);
    }

    // Send an api request to send a verification email to the provided mail address
    const emailResponse = await sendEmail({ email });
    emailResponse.success // If the response is ok, set the status to success, else to error
      ? setStatus(SignUpStatus.SUCCESS)
      : setStatus(SignUpStatus.ERROR);
  };

  return (
    <MainWrapper className="w-full gap-2">
      <form
        className="flex w-[30rem] flex-col gap-3 rounded-lg border border-secondary p-16"
        onSubmit={onSubmit}
      >
        <h1 className="mb-2 text-4xl font-thin tracking-wider text-white">
          SIGN UP
        </h1>
        <input
          className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          placeholder="Email"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          disabled={
            status === SignUpStatus.LOADING || status === SignUpStatus.SUCCESS
          }
        />
        <button
          className="btn mt-2 flex flex-col items-center justify-center rounded-lg border border-emerald-500 bg-primary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50 disabled:opacity-50"
          type="submit"
          disabled={
            status === SignUpStatus.LOADING || status === SignUpStatus.SUCCESS
          }
        >
          {status === SignUpStatus.LOADING ? (
            <LoadingSpinner className="h-5 w-5" />
          ) : (
            <p>Sign up</p>
          )}
        </button>
        {/* The sign up was a success - they must check their email for verification */}
        {status === SignUpStatus.SUCCESS && (
          <SuccessMessage>
            An email has been sent to {email}. Check your inbox for a link to
            create your account.
          </SuccessMessage>
        )}

        {/* An error has occurred - most likely an internal error */}
        {status === SignUpStatus.ERROR && (
          <ErrorMessage>An error has occurred. Please try again.</ErrorMessage>
        )}

        {/* The email provided is invalid */}
        {status === SignUpStatus.INVALID_EMAIL && (
          <ErrorMessage>
            The email provided is invalid. Please use your @uoguelph.ca email.
          </ErrorMessage>
        )}

        {/* The user already exists - they must sign in to continue */}
        {status === SignUpStatus.USER_EXISTS && (
          <ErrorMessage>
            An user with this email already exists.{" "}
            <a href="/signin" className="underline">
              Sign in
            </a>
          </ErrorMessage>
        )}
      </form>
    </MainWrapper>
  );
}
