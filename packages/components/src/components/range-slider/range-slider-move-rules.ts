import type { WarRangeSliderRules } from './range-slider-model.js';

/** Moves one thumb inside its gap limits and pushes its neighbours along; true when the value was limited. */
export function applyPushedMove(
  out: number[],
  at: number,
  value: number,
  rules: WarRangeSliderRules,
): boolean {
  const gap = rules.minGap;
  const low = rules.min + gap * at;
  const high = rules.max - gap * (out.length - 1 - at);
  const bounded = Math.min(high, Math.max(low, value));
  out[at] = bounded;
  for (let i = at + 1; i < out.length; i += 1)
    out[i] = Math.max(out[i]!, out[i - 1]! + gap);
  for (let i = at - 1; i >= 0; i -= 1)
    out[i] = Math.min(out[i]!, out[i + 1]! - gap);
  return bounded !== value;
}

/** Moves one thumb between its neighbours, leaving them in place; true when the value was limited. */
export function applyBoundedMove(
  out: number[],
  at: number,
  value: number,
  rules: WarRangeSliderRules,
): boolean {
  const gap = rules.minGap;
  const low = at > 0 ? out[at - 1]! + gap : rules.min;
  const high = at < out.length - 1 ? out[at + 1]! - gap : rules.max;
  const bounded = Math.max(low, Math.min(high, value));
  out[at] = bounded;
  return bounded !== value;
}

/** Enforces the maximum span between the first and last thumb; true when it had to act. */
export function applyMaxSpan(
  out: number[],
  at: number,
  rules: WarRangeSliderRules,
): boolean {
  const last = out.length - 1;
  if (
    rules.maxSpan === null ||
    last <= 0 ||
    out[last]! - out[0]! <= rules.maxSpan
  )
    return false;
  if (rules.pullAlong) {
    if (at === 0)
      for (let i = 1; i <= last; i += 1)
        out[i] = Math.min(out[i]!, out[0]! + rules.maxSpan);
    else
      for (let i = 0; i < last; i += 1)
        out[i] = Math.max(out[i]!, out[last]! - rules.maxSpan);
  } else if (at === 0) out[0] = out[last]! - rules.maxSpan;
  else out[at] = out[0]! + rules.maxSpan;
  return true;
}
