import { geocoding } from "../config/index.js";
import type { PlaceRef } from "../domain/place-ref.js";
import { weatherProviderChain } from "./providers/provider-chain.js";

export async function searchLocations(
  query: string,
  count: number = geocoding.defaultResultCount,
): Promise<PlaceRef[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  return weatherProviderChain.searchLocations(trimmed, count);
}