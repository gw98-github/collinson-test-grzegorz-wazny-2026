import { config as loadDotenv } from "dotenv";
import { z } from "zod";

loadDotenv({ override: false });

export {
  forecastCache,
  forecastCleanup,
  geocoding,
  scoring,
} from "./app.constants.js";

const envSchema = z.object({
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().positive().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().min(1).default("file:./data/weather.db"),
});

export const env = envSchema.parse(process.env);