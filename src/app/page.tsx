"use client";

import Link from "next/link";
import { MainWrapper } from "socis-components";

export default function Home() {
  return (
    <MainWrapper>
      <h1 className="text-white text-4xl">SOCIS Authentication</h1>
      <Link href="/signin" className="text-primary m-4 hover:underline">
        Sign In
      </Link>
    </MainWrapper>
  );
}
