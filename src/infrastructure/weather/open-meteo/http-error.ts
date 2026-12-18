import {
  WeatherProviderError,
  type WeatherProviderOperation,
} from "../../../application/errors/weather-provider.error.js";

export async function assertOpenMeteoOk(
  response: Response,
  providerId: string,
  operation: WeatherProviderOperation,
): Promise<void> {
  if (response.ok) {
    return;
  }

  let detail: string | undefined;
  try {
    const body = (await response.json()) as { reason?: string; error?: boolean };
    if (body.reason) {
      detail = body.reason;
    }
  } catch {
    // ignore non-JSON error bodies
  }

  throw new WeatherProviderError(
    providerId,
    operation,
    response.status,
    response.statusText,
    detail,
  );
}