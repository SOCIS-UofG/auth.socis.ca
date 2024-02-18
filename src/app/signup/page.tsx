"use client";

import { type FormEvent, useState } from "react";
import { BrowserView } from "react-device-detect";
import { trpc } from "@/lib/trpc/client";
import {
  CustomCursor,
  MainWrapper,
  ErrorMessage,
  SuccessMessage,
  LoadingSpinner,
  Navbar,
} from "socis-components";

/**
 * The sign up status.
 */
enum Status {
  IDLE,
  SUCCESS,
  ERROR,
  USER_EXISTS,
  LOADING,
  INVALID_EMAIL,
}

/**
 * The sign up page.
 *
 * @returns JSX.Element
 */
export default function SignUpPage(): JSX.Element {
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

/**
 * The sign up page components.
 *
 * @returns JSX.Element
 */
function Components(): JSX.Element {
  // States for email and password
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(Status.IDLE);

  const { mutateAsync: sendEmail } =
    trpc.sendAccountCreationEmail.useMutation();
  const { mutateAsync: userExists } = trpc.userExists.useMutation();

  // onSubmit function
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setStatus(Status.LOADING);

    if (!email.endsWith("@uoguelph.ca")) {
      return setStatus(Status.INVALID_EMAIL);
    }

    // Check if the user already exists
    const userResponse = await userExists({ email });
    if (userResponse.exists) {
      return setStatus(Status.USER_EXISTS);
    }

    // Send an api request to send a verification email to the provided mail address
    const emailResponse = await sendEmail({ email });
    emailResponse.success // If the response is ok, set the status to success, else to error
      ? setStatus(Status.SUCCESS)
      : setStatus(Status.ERROR);
  };

  return (
    <MainWrapper className="w-full gap-2">
      <form
        className="flex w-[30rem] flex-col gap-3 rounded-lg border border-primary p-16"
        onSubmit={onSubmit}
      >
        <h1 className="text-4xl font-thin tracking-wider text-white">
          SIGN UP
        </h1>
        <p className="text-white text-sm font-thin mb-2">
          Use your @uoguelph.ca email to create an account.
        </p>
        <input
          className="rounded-lg border border-primary bg-secondary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
          placeholder="Email"
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          disabled={status === Status.LOADING || status === Status.SUCCESS}
        />
        <button
          className="btn mt-2 flex flex-col items-center justify-center rounded-lg border border-primary bg-secondary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50 disabled:opacity-50"
          type="submit"
          disabled={status === Status.LOADING || status === Status.SUCCESS}
        >
          {status === Status.LOADING ? (
            <LoadingSpinner className="h-5 w-5" />
          ) : (
            <p>Sign up</p>
          )}
        </button>
        {/* The sign up was a success - they must check their email for verification */}
        {status === Status.SUCCESS && (
          <SuccessMessage>
            An email has been sent to {email}. Check your inbox for a link to
            create your account.
          </SuccessMessage>
        )}

        {/* An error has occurred - most likely an internal error */}
        {status === Status.ERROR && (
          <ErrorMessage>An error has occurred. Please try again.</ErrorMessage>
        )}

        {/* The email provided is invalid */}
        {status === Status.INVALID_EMAIL && (
          <ErrorMessage>
            The email provided is invalid. Please use your @uoguelph.ca email.
          </ErrorMessage>
        )}

        {/* The user already exists - they must sign in to continue */}
        {status === Status.USER_EXISTS && (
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
