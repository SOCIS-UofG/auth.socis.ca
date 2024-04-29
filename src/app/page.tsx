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
    <MainWrapper className="relative z-40 flex flex-col justify-center items-center min-h-screen w-screen p-12">
      <div className="flex flex-col items-center justify-center bg-secondary border-neutral-700/50 p-12 rounded-xl border-2 gap-4">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-white font-normal text-4xl sm:text-5xl md:text-7xl text-center">
            SOCIS Authentication
          </h1>
          <p className="text-white font-thin text-sm sm:text-base md:text-lg text-center">
            A simple and secure way to authenticate with SOCIS.
          </p>
        </div>

        <Button as={Link} color="primary" href="/signin" className="w-full">
          Sign In
        </Button>

        <Button as={Link} color="default" href="/signup" className="w-full">
          Sign Up
        </Button>

        <Button
          as={Link}
          color="default"
          href="/reset-password"
          className="w-full"
        >
          Reset Password
        </Button>

        <Button
          as={Link}
          color="default"
          href="https://account.socis.ca"
          className="w-full"
        >
          <FaExternalLinkAlt className="mr-2" />
          Go to my account
        </Button>
      </div>
    </MainWrapper>
  );
}
