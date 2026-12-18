import type { PlaceRef } from "../../../domain/types/location.types.js";
import type {
  OpenMeteoGeocodingResponse,
  OpenMeteoGeocodingResult,
} from "./open-meteo.types.js";
import { isPopulatedPlace } from "./geonames-populated-place-codes.js";
import { formatPlaceDisplayName } from "./place-display-name.js";

function toPlaceRef(
  row: OpenMeteoGeocodingResult,
  disambiguateName: boolean,
): PlaceRef {
  return {
    name: disambiguateName ? formatPlaceDisplayName(row) : row.name,
    latitude: row.latitude,
    longitude: row.longitude,
  };
}

export function mapGeocodingResponse(
  body: OpenMeteoGeocodingResponse,
  limit: number,
): PlaceRef[] {
  const rows = body.results ?? [];
  const filtered = rows
    .filter((row) => isPopulatedPlace(row.feature_code))
    .slice(0, limit);
  const disambiguateName = filtered.length > 1;

  return filtered.map((row) => toPlaceRef(row, disambiguateName));
}