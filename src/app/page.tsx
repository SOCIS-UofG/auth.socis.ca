"use client";

import Background from "@/components/ui/global/Background";
import CustomCursor from "@/components/ui/global/CustomCursor";
import MainWrapper from "@/components/ui/global/MainWrapper";
import Navbar from "@/components/ui/global/Navbar";
import { Button, NextUIProvider } from "@nextui-org/react";
import Link from "next/link";
import { BrowserView } from "react-device-detect";
import { FaExternalLinkAlt } from "react-icons/fa";

export default function Home() {
  return (
    <NextUIProvider>
      <Navbar />
      <Background text="AUTH" animated={false} />

      <BrowserView>
        <CustomCursor />
      </BrowserView>

      <Components />
    </NextUIProvider>
  );
}

function Components() {
  return (
    <MainWrapper className="relative z-40 flex min-h-screen w-screen flex-col items-center justify-center p-12">
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-neutral-700/50 bg-secondary p-12">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-center text-4xl font-normal text-white sm:text-5xl md:text-7xl">
            SOCIS Authentication
          </h1>
          <p className="text-center text-sm font-thin text-white sm:text-base md:text-lg">
            A simple and secure way to authenticate with SOCIS.
          </p>
        </div>

        <Button
          as={Link}
          color="primary"
          href="/signin"
          className="w-full disabled:opacity-50"
        >
          Sign In
        </Button>

        <Button
          as={Link}
          color="default"
          href="/signup"
          className="w-full disabled:opacity-50"
        >
          Sign Up
        </Button>

        <Button
          as={Link}
          color="default"
          href="/reset-password"
          className="w-full disabled:opacity-50"
        >
          Reset Password
        </Button>

        <Button
          as={Link}
          color="default"
          href="https://account.socis.ca"
          className="w-full disabled:opacity-50"
        >
          <FaExternalLinkAlt className="mr-2" />
          Go to my account
        </Button>
      </div>
    </MainWrapper>
  );
}
