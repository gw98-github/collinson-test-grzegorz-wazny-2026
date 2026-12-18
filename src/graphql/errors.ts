import type { ExecutionResult } from "graphql";
import { GraphQLError } from "graphql";
import { ValidationError } from "../errors/validation.error.js";
import { WeatherProviderError } from "../errors/weather-provider.error.js";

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

export function formatGraphqlErrors(
  execution: ExecutionWithErrors,
  _context: unknown,
) {
  let statusCode = 200;
  const errors = execution.errors.map((err) => {
    const original = err.originalError;
    if (original instanceof ValidationError) {
      statusCode = 400;
      return new GraphQLError(original.message, {
        extensions: {
          code: original.code,
          issues: original.issues,
        },
      });
    }
    if (original instanceof WeatherProviderError) {
      statusCode = httpStatusForProviderError(original);
      return new GraphQLError(original.message, {
        extensions: {
          code: original.code,
          providerId: original.providerId,
          operation: original.operation,
          upstreamStatus: original.statusCode,
          ...(original.detail ? { detail: original.detail } : {}),
        },
      });
    }
    return err;
  });

  return {
    statusCode,
    response: {
      ...execution,
      errors,
    },
  };
}