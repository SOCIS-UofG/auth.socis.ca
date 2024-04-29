"use client";

import { useState } from "react";
import { BrowserView } from "react-device-detect";
import { trpc } from "@/lib/trpc/client";
import { type Status } from "@/types/global/status";
import Navbar from "@/components/ui/global/Navbar";
import CustomCursor from "@/components/ui/global/CustomCursor";
import MainWrapper from "@/components/ui/global/MainWrapper";
import { Button, Input, NextUIProvider, Spinner } from "@nextui-org/react";
import Link from "next/link";

export default function ResetPasswordPage(): JSX.Element {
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

function Components() {
  const [email, setEmail] = useState<string>("");
  const [status, setStatus] = useState<Status>("idle");

  const { mutateAsync: sendEmail } = trpc.sendPasswordResetEmail.useMutation();

  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <div className="flex w-full max-w-xl flex-col gap-3 rounded-xl border border-neutral-700/50 p-12">
        <div className="flex flex-col items-start justify-start gap-2">
          <h1 className="text-3xl font-normal text-white">
            Reset your password
          </h1>
          <p className="text-sm font-thin text-white">
            Enter your email address to receive a password reset link.
          </p>
        </div>

        <Input
          disabled={status === "success" || status === "loading"}
          className="w-full disabled:opacity-50"
          label="Email"
          placeholder="Enter your email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button
          disabled={status === "success" || status === "loading"}
          className="w-full disabled:opacity-50"
          color="primary"
          onClick={async () => {
            setStatus("loading");

            await sendEmail({ email })
              .then((res) => {
                res.success ? setStatus("loading") : setStatus("error");
              })
              .catch(() => setStatus("error"));
          }}
        >
          {status === "loading" ? (
            <Spinner size="sm" color="white" />
          ) : (
            "Send Email"
          )}
        </Button>

        <Link
          href="/signin"
          className="btn text-sm text-primary hover:underline"
        >
          Go back to sign in
        </Link>

        {status === "success" && (
          <p className="w-full text-primary">
            Email sent to <span className="underline">{email}</span>. Please
            check your inbox for the password reset link.
          </p>
        )}

        {status === "error" && (
          <p className="w-full text-red-500">
            An error occurred while sending the email. Please try again.
          </p>
        )}
      </div>
    </MainWrapper>
  );
}
