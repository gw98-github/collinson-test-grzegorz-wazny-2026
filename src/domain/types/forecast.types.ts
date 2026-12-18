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