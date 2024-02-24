"use client";

import { useState } from "react";
import { BrowserView } from "react-device-detect";
import {
  CustomCursor,
  MainWrapper,
  ErrorMessage,
  Navbar,
  LoadingSpinner,
} from "socis-components";
import { trpc } from "@/lib/trpc/client";

enum Status {
  IDLE,
  SUCCESS,
  ERROR,
  LOADING,
}

export default function ResetPasswordPage(): JSX.Element {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(Status.IDLE);

  const { mutateAsync: sendEmail } = trpc.sendPasswordResetEmail.useMutation();

  return (
    <>
      <Navbar />

      <BrowserView>
        <CustomCursor />
      </BrowserView>

      <MainWrapper>
        <div className="flex w-[30rem] flex-col gap-3 rounded-lg border border-primary p-16">
          <div className="flex flex-col items-start justify-start gap-1">
            <h1 className="text-white text-3xl font-thin">
              Reset your password
            </h1>
            <p className="text-white text-sm font-thin">
              Enter your email address to receive a password reset link.
            </p>
          </div>
          <input
            disabled={status === Status.SUCCESS || status === Status.LOADING}
            className="rounded-lg border border-primary bg-secondary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
            placeholder="Enter your email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            disabled={status === Status.SUCCESS || status === Status.LOADING}
            className="btn mt-2 flex flex-col items-center justify-center rounded-lg border border-primary bg-secondary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50 disabled:opacity-50"
            onClick={async () => {
              setStatus(Status.LOADING);

              const res = await sendEmail({ email });
              res.success ? setStatus(Status.SUCCESS) : setStatus(Status.ERROR);
            }}
          >
            {status === Status.LOADING ? (
              <LoadingSpinner className="w-5 h-5" />
            ) : (
              "Send Email"
            )}
          </button>

          {status === Status.SUCCESS && (
            <div className="w-full">
              <h1 className="text-primary">
                Email sent to <span className="underline">{email}</span>. Please
                check your inbox for the password reset link.
              </h1>
            </div>
          )}

          {status === Status.ERROR && (
            <ErrorMessage>
              <p>Something went wrong. Please try again.</p>
            </ErrorMessage>
          )}
        </div>
      </MainWrapper>
    </>
  );
}
