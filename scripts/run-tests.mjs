import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadDotenv } from "dotenv";

loadDotenv();
process.env.DATABASE_URL ??= "file:./data/vitest.db";
process.env.NODE_ENV ??= "test";

mkdirSync(resolve("data"), { recursive: true });

execSync("npx prisma migrate deploy", { stdio: "inherit", env: process.env });
execSync("npx vitest run", { stdio: "inherit", env: process.env });