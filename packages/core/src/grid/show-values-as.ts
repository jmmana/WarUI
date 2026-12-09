export type ShowValuesAs =
  | 'value'
  | 'percent-of-total'
  | 'percent-of-max'
  | 'difference-from-previous'
  | 'percent-difference-from-previous'
  | 'running-total'
  | 'rank';

/** Transforms a column of numbers for display. Blanks stay blank; zero divisors give null instead of Infinity. */
export function showValuesAs(
  values: readonly (number | null)[],
  mode: ShowValuesAs,
): (number | null)[] {
  const nums = values.filter((v): v is number => v !== null);
  const total = nums.reduce((a, b) => a + b, 0);
  const max = nums.length ? Math.max(...nums) : 0;
  let running = 0;
  let previous: number | null = null;
  const sorted = [...nums].sort((a, b) => b - a);
  const out = values.map((v): number | null => {
    if (v === null) return null;
    let result: number | null;
    switch (mode) {
      case 'percent-of-total':
        result = total === 0 ? null : (v / total) * 100;
        break;
      case 'percent-of-max':
        result = max === 0 ? null : (v / max) * 100;
        break;
      case 'difference-from-previous':
        result = previous === null ? null : v - previous;
        break;
      case 'percent-difference-from-previous':
        result =
          previous === null || previous === 0
            ? null
            : ((v - previous) / Math.abs(previous)) * 100;
        break;
      case 'running-total':
        running += v;
        result = running;
        break;
      case 'rank':
        result = sorted.indexOf(v) + 1;
        break;
      default:
        result = v;
    }
    previous = v;
    return result === null ? null : Math.round(result * 100) / 100;
  });
  return out;
}

/** Suffix for display: percentages get a percent sign. */
export function showValuesSuffix(mode: ShowValuesAs): string {
  return mode.startsWith('percent') ? '%' : '';
}
