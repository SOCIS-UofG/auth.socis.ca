import { type FormEvent, type ReactNode } from "react";
import { Art } from "@/ui/Art";
import { ResultLine } from "@/ui/forms/ResultLine";
import { type Result } from "@/ui/forms/useAction";

const TRUCHET = 7;

interface FormPageProps {
  title: string;
  line?: string;
  /** The fields. */
  children?: ReactNode;
  actions: ReactNode;
  result?: Result;
  /** Something other than the drawing on the other side. */
  picture?: ReactNode;
  onSubmit?: (form: FormData) => void;
}

/** A drawing on one side and a form on the other. */
export function FormPage({
  title,
  line,
  children,
  actions,
  result = {},
  picture = <Art art={TRUCHET} />,
  onSubmit,
}: FormPageProps) {
  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    onSubmit?.(new FormData(event.currentTarget));
  };

  return (
    <section className="halves below-nav">
      {picture}
      <form className="details" onSubmit={submit}>
        <h1>{title}</h1>
        {line && <p>{line}</p>}
        {children && <div className="fields">{children}</div>}
        <div className="row">{actions}</div>
        <ResultLine result={result} />
      </form>
    </section>
  );
}
