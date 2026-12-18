import { describe, expect, it } from "vitest";
import { scoring } from "../../../infrastructure/config/app.constants.js";
import {
  clamp,
  factorScore,
  isFactorPresent,
  weightedScoreFromFactors,
} from "../../scoring.utils.js";

const weights = { a: 0.5, b: 0.3, c: 0.2 };

describe("isFactorPresent", () => {
  it("rejects null, undefined, and NaN", () => {
    expect(isFactorPresent(null)).toBe(false);
    expect(isFactorPresent(undefined)).toBe(false);
    expect(isFactorPresent(Number.NaN)).toBe(false);
  });

  it("accepts finite numbers including zero and negatives", () => {
    expect(isFactorPresent(0)).toBe(true);
    expect(isFactorPresent(-40)).toBe(true);
    expect(isFactorPresent(Infinity)).toBe(true);
  });
});

describe("factorScore", () => {
  it("returns null when value is missing", () => {
    expect(factorScore(null, (n) => n)).toBeNull();
  });
});

describe("clamp", () => {
  it("bounds to 0..100", () => {
    expect(clamp(-5)).toBe(0);
    expect(clamp(150)).toBe(100);
    expect(clamp(42)).toBe(42);
  });
});

describe("weightedScoreFromFactors", () => {
  it("returns null when all factors are missing", () => {
    expect(
      weightedScoreFromFactors({ a: null, b: undefined, c: null }, weights),
    ).toBeNull();
  });

  it("returns null when coverage is below minWeightCoverage", () => {
    expect(
      weightedScoreFromFactors(
        { a: 80, b: null, c: null },
        weights,
        scoring.minWeightCoverage,
      ),
    ).toBeNull();
  });

  it("returns a score when coverage meets minWeightCoverage", () => {
    expect(
      weightedScoreFromFactors(
        { a: 80, b: 60, c: null },
        weights,
        scoring.minWeightCoverage,
      ),
    ).toBe(73);
  });

  it("returns a rounded score when all factors are present", () => {
    expect(
      weightedScoreFromFactors({ a: 100, b: 50, c: 0 }, weights),
    ).toBe(65);
  });

  it("handles extreme factor scores within clamp at aggregate", () => {
    const score = weightedScoreFromFactors(
      { a: 10_000, b: -999, c: 50 },
      weights,
    );
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});