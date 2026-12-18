import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    fileParallelism: false,
    include: ["src/**/*.test.ts", "src/**/*.e2e.test.ts"],
    globalSetup: ["./vitest.global-setup.ts"],
    env: {
      NODE_ENV: "test",
      DATABASE_URL: "file:./data/test.db",
    },
  },
});