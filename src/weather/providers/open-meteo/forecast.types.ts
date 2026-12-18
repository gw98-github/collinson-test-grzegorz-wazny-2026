export type OpenMeteoDailyResponse = {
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