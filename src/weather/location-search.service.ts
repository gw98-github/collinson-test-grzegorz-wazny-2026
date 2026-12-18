import { geocodingConfig } from "../config/geocoding.js";
import type { PlaceRef } from "../domain/place-ref.js";
import { weatherProviderChain } from "./providers/provider-chain.js";

export async function searchLocations(
  query: string,
  count: number = geocodingConfig.defaultResultCount,
): Promise<PlaceRef[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  return weatherProviderChain.searchLocations(trimmed, count);
}