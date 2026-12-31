import "server-only";
import { db } from "./db";

const MINUTE = 60_000;

interface Limit {
  /** What's being counted, like "emails" or "signin:somebody@uoguelph.ca". */
  key: string;
  most: number;
  minutes: number;
}

/** Counts one more, or says no when there were too many already. */
export async function takeTurn({
  key,
  most,
  minutes,
}: Limit): Promise<boolean> {
  const start = new Date(Date.now() - minutes * MINUTE);

  return db.$transaction(async (transaction) => {
    // One at a time for each key, so a burst can't slip past the count
    await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;
    await transaction.attempt.deleteMany({
      where: { key, createdAt: { lt: start } },
    });

    const count = await transaction.attempt.count({ where: { key } });

    if (count >= most) {
      return false;
    }

    await transaction.attempt.create({ data: { key } });

    return true;
  });
}

export async function forgetTurns(key: string): Promise<void> {
  await db.attempt.deleteMany({ where: { key } });
}
