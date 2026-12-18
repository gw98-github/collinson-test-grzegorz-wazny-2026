import type { z } from "zod";

export class ValidationError extends Error {
  readonly code = "BAD_USER_INPUT" as const;

  constructor(readonly issues: z.core.$ZodIssue[]) {
    super("Invalid input");
    this.name = "ValidationError";
  }
}