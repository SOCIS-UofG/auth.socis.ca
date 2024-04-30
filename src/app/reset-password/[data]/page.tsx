"use client";

import { base64decode } from "@/lib/crypto";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrowserView } from "react-device-detect";
import { trpc } from "@/lib/trpc/client";
import { type TokenStatus } from "@/types/global/status";
import { Button, Input, NextUIProvider, Spinner } from "@nextui-org/react";
import Navbar from "@/components/ui/global/Navbar";
import CustomCursor from "@/components/ui/global/CustomCursor";
import MainWrapper from "@/components/ui/global/MainWrapper";
import Link from "next/link";

export default function ResetPasswordPageWithData() {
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
  const [password, setPassword] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [token, setToken] = useState<string>("");
  const [status, setStatus] = useState<TokenStatus>("idle");

  const path = usePathname();
  const unparsedData = path.split("/").pop();

  const { mutateAsync: updatePassword } = trpc.updateUserPassword.useMutation();
  const { mutateAsync: isValidResetToken } =
    trpc.verifyPasswordResetToken.useMutation();

  useEffect(() => {
    if (status !== "idle") {
      return;
    }

    if (!unparsedData || typeof unparsedData !== "string") {
      return setStatus("invalid_token");
    }

    setStatus("verifying_token");

    const decodedData = base64decode(unparsedData);
    const data = JSON.parse(decodedData);

    isValidResetToken(data.token, data.email)
      .then((res) => {
        if (!res.valid) {
          return setStatus("invalid_token");
        }

        setEmail(data.email);
        setToken(data.token);
        setStatus("valid_token");
      })
      .catch(() => setStatus("invalid_token"));
  }, [isValidResetToken, unparsedData]);

  if (status === "idle" || status === "verifying_token") {
    return (
      <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
        <Spinner color="primary" size="lg" />
      </MainWrapper>
    );
  }

  if (status === "invalid_token") {
    return (
      <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
        <h1 className="text-center text-3xl font-bold text-white lg:text-5xl">
          Invalid Token
        </h1>

        <div className="flex w-full flex-col items-center justify-center gap-5">
          <p className="text-center text-sm font-light text-white lg:text-base">
            The password reset link is invalid.
          </p>
          <Button
            className="btn"
            as={Link}
            color="primary"
            href="https://auth.socis.ca/signin"
          >
            Sign in
          </Button>
        </div>
      </MainWrapper>
    );
  }

  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl border border-neutral-700/50 p-16">
        <div className="flex flex-col items-start justify-start gap-2">
          <h1 className="text-3xl font-normal text-white">
            Reset your password
          </h1>
          <p className="text-sm font-thin text-white">
            Update your password for{" "}
            <span className="text-primary underline">{email}</span>.
          </p>
        </div>

        <Input
          disabled={status === "success" || status === "loading"}
          className="w-full disabled:opacity-50"
          label="Email"
          placeholder="Enter your new password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Button
          disabled={status === "success" || status === "loading"}
          className="w-full disabled:opacity-50"
          color="primary"
          onClick={async () => {
            setStatus("loading");

            await updatePassword({ token, email, password })
              .then((res) => {
                if (res.user) {
                  setStatus("success");
                }
              })
              .catch(() => setStatus("error"));
          }}
        >
          {status === "loading" ? (
            <Spinner size="sm" color="white" />
          ) : (
            "Update Password"
          )}
        </Button>

        {status === "success" && (
          <p className="w-full text-primary">
            Password successfully reset for{" "}
            <span className="underline">{email}</span>.
          </p>
        )}

        {status === "error" && (
          <p className="w-full text-red-500">
            An error occurred. Please try again.
          </p>
        )}
      </div>
    </MainWrapper>
  );
}
