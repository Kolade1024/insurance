// Creates an admin password and the two values the server needs. Nothing is saved to disk.
import { randomBytes, scryptSync } from "node:crypto";

const password = randomBytes(15).toString("base64url");
const salt = randomBytes(16);
console.log(`Admin password (store it in a password manager; it can't be recovered):
  ${password}

Environment variables for the server:
ADMIN_PASSWORD_HASH=${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}
SESSION_SECRET=${randomBytes(32).toString("hex")}`);
