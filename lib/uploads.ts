import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";

/** CVs and agent photos live outside the public folder. A route checks who may see each one. */
function folder() {
  const dir = process.env.UPLOAD_DIR;
  if (!dir || !isAbsolute(dir)) throw new Error("Set UPLOAD_DIR to a full path outside the website's public folder.");
  return dir;
}
const pathOf = (id: string) => {
  if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error("Bad file id");
  return join(/* turbopackIgnore: true */ folder(), id);
};

export async function saveUpload(bytes: Uint8Array) {
  const id = randomUUID();
  await mkdir(/* turbopackIgnore: true */ folder(), { recursive: true, mode: 0o700 });
  await writeFile(/* turbopackIgnore: true */ pathOf(id), bytes, { mode: 0o600, flag: "wx" });
  return id;
}
export const readUpload = (id: string) => readFile(/* turbopackIgnore: true */ pathOf(id));
export const removeUpload = (id: string) => unlink(/* turbopackIgnore: true */ pathOf(id)).catch(() => {});
