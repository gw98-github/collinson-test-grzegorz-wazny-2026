import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { PrismaClient } from "@prisma/client";
import { env } from "../../config/index.js";

function sqliteFilePath(databaseUrl: string): string | null {
  const match = /^file:(.+)$/.exec(databaseUrl);
  if (!match) {
    return null;
  }
  return resolve(process.cwd(), match[1]);
}

export function ensureSqliteDatabasePath(databaseUrl: string): void {
  const dbPath = sqliteFilePath(databaseUrl);
  if (dbPath) {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
}

export function runMigrations(): void {
  if (env.NODE_ENV === "test") {
    return;
  }
  ensureSqliteDatabasePath(env.DATABASE_URL);
  execSync("npx prisma migrate deploy", {
    stdio: "pipe",
    env: { ...process.env, DATABASE_URL: env.DATABASE_URL },
  });
}

export function createPrismaClient(): PrismaClient {
  const adapter = new PrismaBetterSqlite3({ url: env.DATABASE_URL });
  return new PrismaClient({ adapter });
}