import { buildApp } from "./app.js";
import { env } from "../infrastructure/config/index.js";

async function main() {
  const app = await buildApp();
  await app.listen({ host: env.HOST, port: env.PORT });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});