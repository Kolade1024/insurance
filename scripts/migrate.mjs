// Creates the database tables. Usage: npm run db:setup (reads .env.local when present)
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
if (!DB_HOST || !DB_NAME || !DB_USER) {
  console.error("Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD first.");
  process.exit(1);
}
const connection = await mysql.createConnection({
  host: DB_HOST, port: Number(DB_PORT ?? 3306), database: DB_NAME, user: DB_USER, password: DB_PASSWORD, multipleStatements: true,
});
await connection.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
// Databases made before agents existed are missing these two columns.
const [old] = await connection.query("SHOW COLUMNS FROM submissions LIKE 'assigned_to'");
if (!old.length) await connection.query("ALTER TABLE submissions ADD assigned_to INT UNSIGNED NULL, ADD assigned_at DATETIME NULL, ADD KEY assigned (assigned_to, status)");
await connection.end();
console.log(`Tables are ready in ${DB_NAME}.`);
