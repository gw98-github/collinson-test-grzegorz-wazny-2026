import type { WeatherGateway } from "../../application/ports/weather.gateway.js";
import type { DailyForecastSlice } from "../../domain/types/forecast.types.js";
import type {
  ForecastLocation,
  PlaceRef,
} from "../../domain/types/location.types.js";
import { OpenMeteoAdapter } from "./open-meteo/open-meteo.adapter.js";

export class WeatherGatewayChain implements WeatherGateway {
  readonly id = "weather-gateway-chain";

  constructor(private readonly gateways: WeatherGateway[]) {}

  async searchLocations(query: string, limit: number): Promise<PlaceRef[]> {
    for (const gateway of this.gateways) {
      const results = await gateway.searchLocations(query, limit);
      // TODO: it can be changed with different strategy, like return first non-empty result, return all results, return results sorted by some criteria etc.
      if (results.length > 0) {
        return results;
      }
    }
    return [];
  }

  async fetchDailyForecast(
    location: ForecastLocation,
  ): Promise<DailyForecastSlice[]> {
    const gateway = this.gateways[0];
    if (!gateway) {
      throw new Error("No weather gateways configured");
    }
    return gateway.fetchDailyForecast(location);
  }
}

export function createWeatherGatewayChain(): WeatherGatewayChain {
  return new WeatherGatewayChain([new OpenMeteoAdapter()]);
}

export const weatherGatewayChain = createWeatherGatewayChain();
