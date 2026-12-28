import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password, salt, 64, (error, key) => (error ? reject(error) : resolve(key))));

export const PASSWORD_MIN = 10;

/** Says what is wrong with a new password, or null if it's fine. */
export function passwordProblem(password: string, email: string) {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (password.length > 200) return "Use fewer than 200 characters.";
  const name = email.split("@")[0].toLowerCase();
  if (new Set(password).size < 5 || (name.length >= 4 && password.toLowerCase().includes(name))) return "Choose a password that's harder to guess.";
  return null;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

/** Takes as long for an unknown account as for a real one, so timing doesn't reveal who has an account. */
export async function passwordMatches(password: string, stored: string | null | undefined) {
  const [salt, hash] = (stored ?? "").split(":");
  const expected = Buffer.from(hash ?? "", "hex");
  const actual = await derive(password.slice(0, 200), Buffer.from(salt ?? "", "hex"));
  return expected.length === 64 && timingSafeEqual(actual, expected);
}
