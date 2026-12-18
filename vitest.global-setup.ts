import { execSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";

export default function globalSetup(): void {
  const databaseUrl =
    process.env.DATABASE_URL ?? "file:./data/test.db";
  process.env.DATABASE_URL = databaseUrl;

  if (databaseUrl.startsWith("file:")) {
    const filePath = databaseUrl.slice("file:".length);
    mkdirSync(path.dirname(filePath), { recursive: true });
    rmSync(filePath, { force: true });
    rmSync(`${filePath}-journal`, { force: true });
  }

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: process.env,
  });
}