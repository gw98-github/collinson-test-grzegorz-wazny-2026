import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: ["./vitest.global-setup.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "file:./data/test.db",
    },
  },
});