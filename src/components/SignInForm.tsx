"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/ui/forms/Field";
import { useAction } from "@/ui/forms/useAction";
import { FormPage } from "./FormPage";
import { LONGEST_EMAIL, LONGEST_PASSWORD } from "./rules";
import { signInTo } from "./signInTo";

export function SignInForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { run, isBusy, result } = useAction(signInTo);

  return (
    <FormPage
      title="Welcome back"
      result={result}
      onSubmit={() => run(email, password, next)}
      actions={
        <>
          <button className="button big" disabled={isBusy}>
            {isBusy ? "One second" : "Sign in"}
          </button>
          <Link className="button big plain" href="/signup">
            Make an account
          </Link>
        </>
      }
    >
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        value={email}
        maxLength={LONGEST_EMAIL}
        isRequired
        onType={setEmail}
      />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        maxLength={LONGEST_PASSWORD}
        isRequired
        onType={setPassword}
      />
      <p>
        <Link className="link" href="/reset-password">
          Forgot your password?
        </Link>
      </p>
    </FormPage>
  );
}
