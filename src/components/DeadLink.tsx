import Link from "next/link";
import { Notice } from "@/ui/Notice";

export function DeadLink({ retryHref }: { retryHref: string }) {
  return (
    <Notice
      title="Too late"
      actions={
        <>
          <Link className="button big" href={retryHref}>
            Get a new one
          </Link>
          <Link className="button big plain" href="/signin">
            Sign in
          </Link>
        </>
      }
    >
      This link doesn&apos;t work anymore. It was already used, or it ran out.
    </Notice>
  );
}
