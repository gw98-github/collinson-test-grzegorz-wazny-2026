import { z } from "zod";
import { geocoding } from "../../../infrastructure/config/index.js";

const latitudeSchema = z.number().min(-90).max(90);
const longitudeSchema = z.number().min(-180).max(180);

export const forecastLocationSchema = z.object({
  latitude: latitudeSchema,
  longitude: longitudeSchema,
});

export const placeRefSchema = z.object({
  name: z.string().trim().min(1),
  latitude: latitudeSchema,
  longitude: longitudeSchema,
});

export const searchLocationsArgsSchema = z.object({
  name: z.string(),
  count: z
    .number()
    .int()
    .positive()
    .max(geocoding.providerFetchCount)
    .optional(),
});

export const activityRankingsArgsSchema = z.object({
  location: forecastLocationSchema,
});