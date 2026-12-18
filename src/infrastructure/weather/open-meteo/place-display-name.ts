import type { OpenMeteoGeocodingResult } from "./open-meteo.types.js";

function nonEmptyPart(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function formatPlaceDisplayName(row: OpenMeteoGeocodingResult): string {
  const parts = [
    row.name,
    nonEmptyPart(row.country),
    nonEmptyPart(row.admin1),
    nonEmptyPart(row.admin2),
    nonEmptyPart(row.admin3),
    nonEmptyPart(row.admin4),
  ].filter((part): part is string => part !== undefined);

  return parts.join(", ");
}