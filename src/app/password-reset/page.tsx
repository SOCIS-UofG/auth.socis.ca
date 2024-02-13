"use client";

import { useState } from "react";
import { BrowserView } from "react-device-detect";
import {
  CustomCursor,
  MainWrapper,
  ErrorMessage,
  LoadingSpinnerCenter,
  Navbar,
} from "socis-components";
import { trpc } from "@/app/_trpc/client";

enum ResetPasswordStatus {
  IDLE,
  SUCCESS,
  ERROR,
  LOADING,
}

export default function ResetPasswordPage(): JSX.Element {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(ResetPasswordStatus.IDLE);

  if (status === ResetPasswordStatus.LOADING) {
    return <LoadingSpinnerCenter />;
  }

  const { mutateAsync: sendEmail } = trpc.sendPasswordResetEmail.useMutation();

  return (
    <>
      <Navbar />

      <BrowserView>
        <CustomCursor />
      </BrowserView>

      <MainWrapper>
        <div className="flex w-[30rem] flex-col gap-3 rounded-lg border border-secondary p-16">
          <input
            disabled={status === ResetPasswordStatus.SUCCESS}
            className="rounded-lg border border-emerald-500 bg-primary px-4 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out focus:outline-none disabled:opacity-50"
            placeholder="Enter your email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <button
            disabled={status === ResetPasswordStatus.SUCCESS}
            className="btn mt-2 rounded-lg border border-emerald-500 bg-primary px-10 py-3 text-base font-thin tracking-wider text-white duration-300 ease-in-out hover:bg-emerald-950/50 disabled:opacity-50"
            onClick={async () => {
              setStatus(ResetPasswordStatus.LOADING);

              const res = await sendEmail({ email });
              res.success
                ? setStatus(ResetPasswordStatus.SUCCESS)
                : setStatus(ResetPasswordStatus.ERROR);
            }}
          >
            Reset password
          </button>

          {status === ResetPasswordStatus.SUCCESS && (
            <div className="w-full">
              <h1 className="text-emerald-500">
                Email sent to <span className="underline">{email}</span>. Please
                check your inbox for the password reset link.
              </h1>
            </div>
          )}

          {status === ResetPasswordStatus.ERROR && (
            <ErrorMessage>
              <p>Something went wrong. Please try again.</p>
            </ErrorMessage>
          )}
        </div>
      </MainWrapper>
    </>
  );
}
