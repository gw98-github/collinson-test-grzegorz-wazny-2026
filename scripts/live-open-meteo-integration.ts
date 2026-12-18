const GEOCODING_URL =
  "https://geocoding-api.open-meteo.com/v1/search?name=Warsaw&count=1&language=en&format=json";
const FORECAST_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=52.23&longitude=21.01&forecast_days=7&timezone=auto&daily=temperature_2m_max,temperature_2m_min";

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
}

async function main(): Promise<void> {
  const geocodingRes = await fetch(GEOCODING_URL);
  assert(geocodingRes.ok, `geocoding HTTP ${geocodingRes.status}`);
  const geocoding = (await geocodingRes.json()) as {
    results?: { name: string; latitude: number; longitude: number }[];
  };
  assert(
    Array.isArray(geocoding.results) && geocoding.results.length > 0,
    "geocoding returned no results",
  );

  const forecastRes = await fetch(FORECAST_URL);
  assert(forecastRes.ok, `forecast HTTP ${forecastRes.status}`);
  const forecast = (await forecastRes.json()) as {
    daily?: { time?: string[] };
  };
  assert(
    Array.isArray(forecast.daily?.time) && forecast.daily.time.length >= 7,
    "forecast daily.time missing or too short",
  );

  console.warn("OK: live Open-Meteo geocoding and forecast integration");
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
