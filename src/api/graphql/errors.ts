import type { ExecutionResult } from "graphql";
import { GraphQLError } from "graphql";
import { PersistenceError } from "../../application/errors/persistence.error.js";
import { ValidationError } from "../../application/errors/validation.error.js";
import { WeatherProviderError } from "../../application/errors/weather-provider.error.js";

type ExecutionWithErrors = ExecutionResult & {
  errors: NonNullable<ExecutionResult["errors"]>;
};

function httpStatusForProviderError(error: WeatherProviderError): number {
  if (error.statusCode === 429) {
    return 429;
  }
  if (error.statusCode >= 500) {
    return 502;
  }
  return 502;
}

function unwrapMercuriusValidationErrors(
  err: GraphQLError,
): GraphQLError[] | null {
  const original = err.originalError;
  if (
    typeof original !== "object" ||
    original === null ||
    !("errors" in original) ||
    !Array.isArray(original.errors)
  ) {
    return null;
  }

  return original.errors.map((item) =>
    item instanceof GraphQLError
      ? item
      : new GraphQLError(
          item instanceof Error ? item.message : String(item),
        ),
  );
}

export function formatGraphqlErrors(
  execution: ExecutionWithErrors,
  _context: unknown,
) {
  let statusCode = 200;
  const errors = execution.errors.flatMap((err) => {
    const unwrapped = unwrapMercuriusValidationErrors(err);
    if (unwrapped) {
      const original = err.originalError;
      if (
        typeof original === "object" &&
        original !== null &&
        "statusCode" in original &&
        typeof original.statusCode === "number" &&
        original.statusCode >= 400
      ) {
        statusCode = original.statusCode;
      }
      return unwrapped;
    }

    const original = err.originalError;
    if (original instanceof ValidationError) {
      statusCode = 400;
      return [
        new GraphQLError(original.message, {
          extensions: {
            code: original.code,
            issues: original.issues,
          },
        }),
      ];
    }
    if (original instanceof WeatherProviderError) {
      statusCode = httpStatusForProviderError(original);
      return [
        new GraphQLError(original.message, {
          extensions: {
            code: original.code,
            providerId: original.providerId,
            operation: original.operation,
            upstreamStatus: original.statusCode,
            ...(original.detail ? { detail: original.detail } : {}),
          },
        }),
      ];
    }
    if (original instanceof PersistenceError) {
      statusCode = 503;
      return [
        new GraphQLError(original.message, {
          extensions: {
            code: original.code,
            operation: original.operation,
            ...(original.detail ? { detail: original.detail } : {}),
          },
        }),
      ];
    }
    return [err];
  });

  return {
    statusCode,
    response: {
      ...execution,
      errors,
    },
  };
}