"use client";

import { LinkButton, MainWrapper } from "socis-components";

export default function Home() {
  return (
    <MainWrapper>
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="flex flex-col items-center justify-center gap-2">
          <h1 className="text-white font-thin text-4xl sm:text-5xl md:text-7xl text-center">
            SOCIS Authentication
          </h1>
          <p className="text-white font-thin text-sm sm:text-base md:text-lg text-center">
            A simple and secure way to authenticate with SOCIS.
          </p>
        </div>
        <LinkButton href="/signin" className="w-full">
          Sign In
        </LinkButton>
        <LinkButton href="/signup" className="w-full">
          Sign Up
        </LinkButton>
        <LinkButton href="/reset-password" className="w-full">
          Reset Password
        </LinkButton>
        <LinkButton href="https://account.socis.ca" className="w-full">
          Go to my account
        </LinkButton>
      </div>
    </MainWrapper>
  );
}
