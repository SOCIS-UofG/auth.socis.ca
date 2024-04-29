"use client";

import Link from "next/link";
import { type FormEvent, useState, useEffect } from "react";
import { BrowserView } from "react-device-detect";
import { signIn } from "next-auth/react";
import { type AuthStatus } from "@/types/global/status";
import Navbar from "@/components/ui/global/Navbar";
import CustomCursor from "@/components/ui/global/CustomCursor";
import MainWrapper from "@/components/ui/global/MainWrapper";
import { Button, Input, NextUIProvider, Spinner } from "@nextui-org/react";

export default function LoginPage(): JSX.Element {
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

function Components(): JSX.Element {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [status, setStatus] = useState<AuthStatus>("idle");

  // Get the error url param if it exists
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const error = urlParams.get("error");

    if (error) {
      setStatus("invalid_credentials");
    }
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setStatus("loading");

    await signIn("credentials", {
      email,
      password,
      redirect: true,
      callbackUrl: "https://account.socis.ca/",
    })
      .then((res) => {
        if (res?.error) {
          return setStatus("invalid_credentials");
        }

        res?.ok ? setStatus("success") : setStatus("invalid_credentials");
      })
      .catch(() => setStatus("error"));
  }

  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <form
        className="flex w-full max-w-lg flex-col gap-3 rounded-xl border border-neutral-700/50 p-16"
        onSubmit={async (e) => await onSubmit(e)}
      >
        <div className="flex flex-col items-start justify-start gap-2">
          <h1 className="text-4xl font-normal tracking-wider text-white">
            Exec. Sign in
          </h1>
          <p className="text-sm font-thin text-white">
            Sign in to your account to access the dashboard.
          </p>
        </div>

        <Input
          className="w-full disabled:opacity-50"
          label="Email"
          placeholder="Email"
          type="email"
          disabled={status === "loading"}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          className="w-full disabled:opacity-50"
          label="Password"
          placeholder="Password"
          type="password"
          disabled={status === "loading"}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Link
          href="/reset-password"
          className="btn text-sm text-primary hover:underline"
        >
          Forgot Password?
        </Link>
        <Button
          color="primary"
          className="w-full disabled:opacity-50"
          type="submit"
          disabled={status === "loading"}
        >
          {status === "loading" ? (
            <Spinner size="sm" color="white" />
          ) : (
            "Sign in"
          )}
        </Button>

        {status === "invalid_credentials" && (
          <p className="w-full text-red-500">Invalid credentials</p>
        )}

        {status === "error" && (
          <p className="w-full text-red-500">An error occurred</p>
        )}

        <p className="text-center text-sm text-white">
          Don&rsquo;t have an account?{" "}
          <Link href="/signup" className="btn text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </form>
    </MainWrapper>
  );
}
