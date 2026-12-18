import type { PlaceRef } from "../../domain/types/location.types.js";
import type { WeatherGateway } from "../ports/weather.gateway.js";

export async function searchLocations(
  weather: Pick<WeatherGateway, "searchLocations">,
  query: string,
  count: number,
): Promise<PlaceRef[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  return weather.searchLocations(trimmed, count);
}