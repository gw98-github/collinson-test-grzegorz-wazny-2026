import { config as loadDotenv } from "dotenv";
import { z } from "zod";

loadDotenv({ override: false });

export const geocoding = {
  defaultResultCount: 10,
  providerFetchCount: 50,
} as const;

export const scoring = {
  minWeightCoverage: 0.75,
} as const;

export const forecastCache = {
  ttlHours: 6,
} as const;

const envSchema = z.object({
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().min(1).default("file:./data/weather.db"),
});

export const env = envSchema.parse(process.env);