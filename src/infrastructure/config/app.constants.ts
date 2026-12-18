export const geocoding = {
  defaultResultCount: 10,
  providerFetchCount: 50,
} as const;

export const forecastCache = {
  ttlHours: 6,
} as const;

export const scoring = {
  minWeightCoverage: 0.75,
} as const;