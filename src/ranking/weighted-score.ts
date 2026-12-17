export function clamp(score: number): number {
  return Math.min(100, Math.max(0, score));
}

export function weightedScore(
  parts: Record<string, number>,
  weights: Record<string, number>,
): number {
  const total = Object.entries(weights).reduce(
    (sum, [key, weight]) => sum + parts[key]! * weight,
    0,
  );
  return Math.round(total * 100) / 100;
}