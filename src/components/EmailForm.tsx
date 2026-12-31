"use client";

import Link from "next/link";
import { useState } from "react";
import { Field } from "@/ui/forms/Field";
import { type Result, useAction } from "@/ui/forms/useAction";
import { FormPage } from "./FormPage";
import { LONGEST_EMAIL } from "./rules";

interface EmailFormProps {
  title: string;
  line: string;
  hint?: string;
  /** What it says once the email is out. */
  sentLine: string;
  onSend: (form: FormData) => Promise<Result>;
}

/** Asks for your email and sends a link to it. */
export function EmailForm({
  title,
  line,
  hint,
  sentLine,
  onSend,
}: EmailFormProps) {
  const [email, setEmail] = useState("");
  const { run, isBusy, result } = useAction(onSend);

  if (result.message) {
    return (
      <FormPage
        title="Check your email"
        line={sentLine}
        actions={
          <Link className="button big" href="/signin">
            Back to sign in
          </Link>
        }
      />
    );
  }

  return (
    <FormPage
      title={title}
      line={line}
      result={result}
      onSubmit={run}
      actions={
        <>
          <button className="button big" disabled={isBusy}>
            {isBusy ? "Sending" : "Send the link"}
          </button>
          <Link className="button big plain" href="/signin">
            Back to sign in
          </Link>
        </>
      }
    >
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        hint={hint}
        value={email}
        maxLength={LONGEST_EMAIL}
        isRequired
        onType={setEmail}
      />
    </FormPage>
  );
}
