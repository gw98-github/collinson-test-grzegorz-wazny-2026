import { describe, expect, it } from "vitest";
import { GraphQLError } from "graphql";
import { PersistenceError } from "../../../application/errors/persistence.error.js";
import { formatGraphqlErrors } from "../errors.js";

describe("formatGraphqlErrors", () => {
  it("maps PersistenceError to 503 with PERSISTENCE_ERROR extension", () => {
    const original = new PersistenceError(
      "findBundle",
      new Error("disk I/O error"),
    );
    const execution = {
      data: null,
      errors: [
        new GraphQLError("Persistence findBundle failed", {
          originalError: original,
        }),
      ],
    };

    const result = formatGraphqlErrors(execution, undefined);

    expect(result.statusCode).toBe(503);
    expect(result.response.errors).toHaveLength(1);
    expect(result.response.errors[0]?.extensions).toMatchObject({
      code: "PERSISTENCE_ERROR",
      operation: "findBundle",
    });
  });
});