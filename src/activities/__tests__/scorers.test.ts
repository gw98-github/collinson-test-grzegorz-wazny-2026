import { describe, expect, it } from "vitest";
import type { ActivityScorerBase } from "../activity-scorer.base.js";
import { IndoorSightseeingScorer } from "../scorers/indoor-sightseeing.scorer.js";
import { OutdoorSightseeingScorer } from "../scorers/outdoor-sightseeing.scorer.js";
import { SkiingScorer } from "../scorers/skiing.scorer.js";
import { SurfingScorer } from "../scorers/surfing.scorer.js";
import {
  forecastDay,
  pleasantOutdoorNumbers,
  pleasantSkiingNumbers,
  pleasantSurfingNumbers,
} from "./forecast-fixtures.js";

const outdoorScorer = new OutdoorSightseeingScorer();

type ScorerCase = {
  label: string;
  scorer: ActivityScorerBase;
  belowMinCoverage: ReturnType<typeof forecastDay>;
  aboveMinCoverage: ReturnType<typeof forecastDay>;
  allProvided: ReturnType<typeof forecastDay>;
  weird: ReturnType<typeof forecastDay>;
};

// Weight coverage uses scorer weights: below 75% vs at/above 75% (see HISTORY).
const scorerCases: ScorerCase[] = [
  {
    label: "SkiingScorer",
    scorer: new SkiingScorer(),
    belowMinCoverage: forecastDay({
      temperature2mMax: pleasantSkiingNumbers.temperature2mMax,
      temperature2mMin: pleasantSkiingNumbers.temperature2mMin,
      snowfallSum: pleasantSkiingNumbers.snowfallSum,
      rainSum: pleasantSkiingNumbers.rainSum,
    }),
    aboveMinCoverage: forecastDay({
      temperature2mMax: pleasantSkiingNumbers.temperature2mMax,
      temperature2mMin: pleasantSkiingNumbers.temperature2mMin,
      snowfallSum: pleasantSkiingNumbers.snowfallSum,
      rainSum: pleasantSkiingNumbers.rainSum,
      sunshineDuration: pleasantSkiingNumbers.sunshineDuration,
    }),
    allProvided: forecastDay(pleasantSkiingNumbers),
    weird: forecastDay({
      ...pleasantSkiingNumbers,
      temperature2mMax: 85,
      temperature2mMin: -35,
      snowfallSum: 200,
      rainSum: -2,
      windSpeed10mMax: 120,
      windGusts10mMax: Number.NaN,
    }),
  },
  {
    label: "SurfingScorer",
    scorer: new SurfingScorer(),
    belowMinCoverage: forecastDay({
      windSpeed10mMax: pleasantSurfingNumbers.windSpeed10mMax,
      windGusts10mMax: pleasantSurfingNumbers.windGusts10mMax,
    }),
    aboveMinCoverage: forecastDay({
      windSpeed10mMax: pleasantSurfingNumbers.windSpeed10mMax,
      windGusts10mMax: pleasantSurfingNumbers.windGusts10mMax,
      rainSum: pleasantSurfingNumbers.rainSum,
    }),
    allProvided: forecastDay(pleasantSurfingNumbers),
    weird: forecastDay({
      windSpeed10mMax: 0.5,
      windGusts10mMax: 200,
      rainSum: 50,
      temperature2mMax: Number.NaN,
      sunshineDuration: -1000,
    }),
  },
  {
    label: "OutdoorSightseeingScorer",
    scorer: outdoorScorer,
    belowMinCoverage: forecastDay({
      rainSum: pleasantOutdoorNumbers.rainSum,
      temperature2mMax: pleasantOutdoorNumbers.temperature2mMax,
      temperature2mMin: pleasantOutdoorNumbers.temperature2mMin,
      windSpeed10mMax: pleasantOutdoorNumbers.windSpeed10mMax,
    }),
    aboveMinCoverage: forecastDay(pleasantOutdoorNumbers),
    allProvided: forecastDay(pleasantOutdoorNumbers),
    weird: forecastDay({
      rainSum: 100,
      sunshineDuration: 0,
      temperature2mMax: -20,
      temperature2mMin: -25,
      windSpeed10mMax: 0,
    }),
  },
  {
    label: "IndoorSightseeingScorer",
    scorer: new IndoorSightseeingScorer(outdoorScorer),
    belowMinCoverage: forecastDay({
      rainSum: pleasantOutdoorNumbers.rainSum,
      temperature2mMax: pleasantOutdoorNumbers.temperature2mMax,
      temperature2mMin: pleasantOutdoorNumbers.temperature2mMin,
      windSpeed10mMax: pleasantOutdoorNumbers.windSpeed10mMax,
    }),
    aboveMinCoverage: forecastDay(pleasantOutdoorNumbers),
    allProvided: forecastDay(pleasantOutdoorNumbers),
    weird: forecastDay({
      rainSum: 100,
      sunshineDuration: 0,
      temperature2mMax: -20,
      temperature2mMin: -25,
      windSpeed10mMax: 0,
    }),
  },
];

function expectValidScore(score: number | null): asserts score is number {
  expect(score).not.toBeNull();
  expect(score).toBeGreaterThanOrEqual(0);
  expect(score).toBeLessThanOrEqual(100);
  expect(Number.isInteger(score)).toBe(true);
}

describe.each(scorerCases)("$label", (scorerCase) => {
  it("returns null when all forecast fields are missing", () => {
    expect(scorerCase.scorer.compute(forecastDay())).toBeNull();
  });

  it("returns null when weight coverage is below minWeightCoverage", () => {
    expect(scorerCase.scorer.compute(scorerCase.belowMinCoverage)).toBeNull();
  });

  it("returns a score when weight coverage meets minWeightCoverage", () => {
    expectValidScore(scorerCase.scorer.compute(scorerCase.aboveMinCoverage));
  });

  it("returns a score when all weighted inputs are present", () => {
    expectValidScore(scorerCase.scorer.compute(scorerCase.allProvided));
  });

  it("handles extreme or invalid numeric inputs without throwing", () => {
    const score = scorerCase.scorer.compute(scorerCase.weird);
    if (score !== null) {
      expectValidScore(score);
    }
  });
});

describe("IndoorSightseeingScorer", () => {
  it("inverts outdoor score when outdoor score is available", () => {
    const outdoor = outdoorScorer.compute(forecastDay(pleasantOutdoorNumbers));
    const indoor = new IndoorSightseeingScorer(outdoorScorer).compute(
      forecastDay(pleasantOutdoorNumbers),
    );
    expect(outdoor).not.toBeNull();
    expect(indoor).toBe(100 - outdoor!);
  });
});