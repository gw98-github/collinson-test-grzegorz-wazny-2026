import type { z } from "zod";
import { ValidationError } from "../../../application/errors/validation.error.js";

export function parseGraphqlArgs<T extends z.ZodType>(
  schema: T,
  args: unknown,
): z.infer<T> {
  const result = schema.safeParse(args);
  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }
  return result.data;
}