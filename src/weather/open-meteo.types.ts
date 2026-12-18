export type DailyForecastSlice = {
  date: string;
  temperature2mMax: number | null;
  temperature2mMin: number | null;
  snowfallSum: number | null;
  rainSum: number | null;
  sunshineDuration: number | null;
  windSpeed10mMax: number | null;
  windGusts10mMax: number | null;
};

type OpenMeteoDailyResponse = {
  daily: {
    time: string[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    snowfall_sum: (number | null)[];
    rain_sum: (number | null)[];
    sunshine_duration: (number | null)[];
    windspeed_10m_max: (number | null)[];
    windgusts_10m_max: (number | null)[];
  };
};

function toNullableNumber(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }
  return value;
}

export function mapOpenMeteoDailyResponse(
  body: OpenMeteoDailyResponse,
): DailyForecastSlice[] {
  const { daily } = body;
  return daily.time.map((date, i) => ({
    date,
    temperature2mMax: toNullableNumber(daily.temperature_2m_max[i]),
    temperature2mMin: toNullableNumber(daily.temperature_2m_min[i]),
    snowfallSum: toNullableNumber(daily.snowfall_sum[i]),
    rainSum: toNullableNumber(daily.rain_sum[i]),
    sunshineDuration: toNullableNumber(daily.sunshine_duration[i]),
    windSpeed10mMax: toNullableNumber(daily.windspeed_10m_max[i]),
    windGusts10mMax: toNullableNumber(daily.windgusts_10m_max[i]),
  }));
}