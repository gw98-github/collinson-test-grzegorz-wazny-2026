import { scoring } from "../infrastructure/config/app.constants.js";

export function clamp(score: number): number {
  return Math.min(100, Math.max(0, score));
}

export function isFactorPresent(value: number | null | undefined): value is number {
  return value !== null && value !== undefined && !Number.isNaN(value);
}

export function factorScore(
  value: number | null,
  scoreFn: (n: number) => number,
): number | null {
  if (!isFactorPresent(value)) return null;
  return scoreFn(value);
}

export function weightedScoreFromFactors(
  factors: Record<string, number | null | undefined>,
  weights: Record<string, number>,
  minCoverage: number = scoring.minWeightCoverage,
): number | null {
  let totalWeight = 0;
  let availableWeight = 0;
  let weightedSum = 0;

  for (const [key, weight] of Object.entries(weights)) {
    totalWeight += weight;
    const factor = factors[key];
    if (isFactorPresent(factor)) {
      availableWeight += weight;
      weightedSum += factor * weight;
    }
  }

  if (totalWeight === 0 || availableWeight / totalWeight < minCoverage) {
    return null;
  }

  return Math.round(clamp(weightedSum / availableWeight));
}