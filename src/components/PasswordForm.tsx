"use client";

import { useState } from "react";
import { Field } from "@/ui/forms/Field";
import { type Result, useAction } from "@/ui/forms/useAction";
import { MemberCard } from "@/ui/MemberCard";
import { FormPage } from "./FormPage";
import { LONGEST_NAME, LONGEST_PASSWORD, SHORTEST_PASSWORD } from "./rules";
import { signInTo } from "./signInTo";

interface PasswordFormProps {
  title: string;
  submitLabel: string;
  email: string;
  /** New people also pick their name, and see their card. */
  hasName?: boolean;
  onSave: (form: FormData) => Promise<Result>;
}

/** Sets a password and signs you in with it. */
export function PasswordForm({
  title,
  submitLabel,
  email,
  hasName = false,
  onSave,
}: PasswordFormProps) {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const { run, isBusy, result } = useAction(async (form: FormData) => {
    const saved = await onSave(form);

    return saved.error ? saved : signInTo(email, password);
  });

  return (
    <FormPage
      title={title}
      result={result}
      onSubmit={run}
      picture={
        hasName ? (
          <div className="showcase">
            <MemberCard name={name} isPass />
          </div>
        ) : undefined
      }
      actions={
        <button className="button big" disabled={isBusy}>
          {isBusy ? "One second" : submitLabel}
        </button>
      }
    >
      {hasName && (
        <Field
          name="name"
          label="Name"
          autoComplete="name"
          value={name}
          maxLength={LONGEST_NAME}
          isRequired
          onType={setName}
        />
      )}
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        value={email}
        isLocked
        onType={() => undefined}
      />
      <Field
        name="password"
        label={`Password, at least ${SHORTEST_PASSWORD} characters`}
        type="password"
        autoComplete="new-password"
        value={password}
        minLength={SHORTEST_PASSWORD}
        maxLength={LONGEST_PASSWORD}
        isRequired
        onType={setPassword}
      />
    </FormPage>
  );
}
