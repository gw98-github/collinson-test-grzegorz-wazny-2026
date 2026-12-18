// https://www.geonames.org/export/codes.html — populated places (cities/towns and admin seats).
// Excludes PPLH/PPLQ/PPLW/PPLX (historical, abandoned, destroyed, neighborhood sections).
export const POPULATED_PLACE_FEATURE_CODES = new Set([
  "PPL",
  "PPLA",
  "PPLA2",
  "PPLA3",
  "PPLA4",
  "PPLA5",
  "PPLC",
  "PPLG",
  "PPLL",
]);

export function isPopulatedPlace(featureCode: string): boolean {
  return POPULATED_PLACE_FEATURE_CODES.has(featureCode);
}