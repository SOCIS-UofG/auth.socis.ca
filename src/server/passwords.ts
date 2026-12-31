import "server-only";
import {
  createHash,
  randomBytes,
  scrypt as scryptWithCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptWithCallback);

const PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_BYTES = 64;

/** What older accounts have: SHA-256 without a salt. */
const OLD_HASH = /^[0-9a-f]{64}$/;

async function derive(password: string, salt: string): Promise<Buffer> {
  return (await scrypt(password.normalize(), salt, KEY_BYTES)) as Buffer;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const key = await derive(password, salt);

  return [PREFIX, salt, key.toString("hex")].join("$");
}

export function isOldHash(hash: string): boolean {
  return OLD_HASH.test(hash);
}

function isSame(one: Buffer, other: Buffer): boolean {
  return one.length === other.length && timingSafeEqual(one, other);
}

export async function checkPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  if (isOldHash(hash)) {
    const digest = createHash("sha256").update(password).digest();

    return isSame(digest, Buffer.from(hash, "hex"));
  }

  const [prefix, salt = "", key = ""] = hash.split("$");
  // Works it out even without a match, so nobody can time which emails exist
  const derived = await derive(password, salt);

  return prefix === PREFIX && isSame(derived, Buffer.from(key, "hex"));
}
