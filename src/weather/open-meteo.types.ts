export type DailyForecastSlice = {
  date: string;
  temperature2mMax: number;
  temperature2mMin: number;
  snowfallSum: number;
  rainSum: number;
  sunshineDuration: number;
  windSpeed10mMax: number;
  windGusts10mMax: number;
};

type OpenMeteoDailyResponse = {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    snowfall_sum: number[];
    rain_sum: number[];
    sunshine_duration: number[];
    windspeed_10m_max: number[];
    windgusts_10m_max: number[];
  };
};

export function mapOpenMeteoDailyResponse(
  body: OpenMeteoDailyResponse,
): DailyForecastSlice[] {
  const { daily } = body;
  return daily.time.map((date, i) => ({
    date,
    temperature2mMax: daily.temperature_2m_max[i]!,
    temperature2mMin: daily.temperature_2m_min[i]!,
    snowfallSum: daily.snowfall_sum[i]!,
    rainSum: daily.rain_sum[i]!,
    sunshineDuration: daily.sunshine_duration[i]!,
    windSpeed10mMax: daily.windspeed_10m_max[i]!,
    windGusts10mMax: daily.windgusts_10m_max[i]!,
  }));
}