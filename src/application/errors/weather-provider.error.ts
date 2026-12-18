export type WeatherProviderOperation = "geocoding" | "forecast";

export class WeatherProviderError extends Error {
  readonly code = "WEATHER_PROVIDER_ERROR" as const;

  constructor(
    readonly providerId: string,
    readonly operation: WeatherProviderOperation,
    readonly statusCode: number,
    readonly statusText: string,
    readonly detail?: string,
  ) {
    const detailSuffix = detail ? ` — ${detail}` : "";
    super(
      `Weather provider "${providerId}" ${operation} failed: ${statusCode} ${statusText}${detailSuffix}`,
    );
    this.name = "WeatherProviderError";
  }
}