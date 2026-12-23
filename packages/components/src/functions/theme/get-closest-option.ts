import { computeEditDistance } from './compute-edit-distance.js';

/** Returns the closest valid candidate for misspelling/case-mismatch suggestions. */
export function getClosestOption(
  value: string,
  candidates: readonly string[],
): string | undefined {
  const lower = value.trim().toLowerCase();
  if (!lower) return undefined;
  let best: string | undefined;
  let bestDist = Infinity;
  for (const candidate of candidates) {
    if (candidate === lower) return candidate;
    const dist = computeEditDistance(lower, candidate.toLowerCase());
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  const threshold = Math.max(2, Math.floor(lower.length / 2));
  return bestDist <= threshold ? best : undefined;
}
