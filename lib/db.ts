import "server-only";
import mysql, { type Pool } from "mysql2/promise";

const globalPool = globalThis as typeof globalThis & { everoraPool?: Pool };

export function db(): Pool {
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD } = process.env;
  if (!DB_HOST || !DB_NAME || !DB_USER) throw new Error("Database is not configured. Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD.");
  return (globalPool.everoraPool ??= mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT ?? 3306),
    database: DB_NAME,
    user: DB_USER,
    password: DB_PASSWORD,
    // Shared hosting allows few connections at once.
    connectionLimit: 4,
    charset: "utf8mb4",
    timezone: "Z",
    connectTimeout: 8000,
  }));
}
