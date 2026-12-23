/** Label contrast helpers of `war-bar-chart`. */
type Rgb = [number, number, number];

const computeLuminance = ([r, g, b]: Rgb) => {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

/** Computes the ratio. */
export const computeRatio = (a: Rgb, b: Rgb): number => {
  const [high, low] = [computeLuminance(a), computeLuminance(b)].sort(
    (x, y) => y - x,
  );
  return (high! + 0.05) / (low! + 0.05);
};

const parseOf = (value: string): Rgb | undefined => {
  const found = value.match(/^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/);
  return found
    ? [Number(found[1]), Number(found[2]), Number(found[3])]
    : undefined;
};

type Candidate = { token: string; ratio: number };

/** Colors `color: 'auto'` labels from the fill actually painted below them. */
export function renderContrast(root: ParentNode, minimum = 4.5): void {
  for (const text of root.querySelectorAll<SVGElement>('[data-auto]')) {
    const id = text.dataset.auto;
    const bar = id && root.querySelector(`.bar[data-id="${id}"]`);
    const fill = bar && parseOf(getComputedStyle(bar).fill);
    if (!fill) {
      // Patterned or gradient fills have no single color: a halo keeps it readable.
      text.style.fill = 'var(--war-color-on-surface)';
      text.style.stroke = 'var(--war-color-surface)';
      text.style.paintOrder = 'stroke';
      continue;
    }
    // The theme's surface and text colors are the light and dark candidates.
    const [first, second] = [
      'var(--war-color-surface)',
      'var(--war-color-on-surface)',
    ].map((token) => {
      text.style.fill = token;
      const rgb = parseOf(getComputedStyle(text).fill);
      return { token, ratio: rgb ? computeRatio(rgb, fill) : 0 };
    }) as [Candidate, Candidate];
    const [best, other] =
      first.ratio >= second.ratio ? [first, second] : [second, first];
    text.style.fill = best.token;
    // A halo of the other color rescues a ratio below the minimum.
    const low = best.ratio < minimum;
    text.style.stroke = low ? other.token : '';
    text.style.paintOrder = low ? 'stroke' : '';
  }
}

/** Whole percentages that add up to exactly 100 (largest remainder). */
export function computePercentages(
  values: readonly number[],
  decimals = 0,
): number[] {
  const total = values.reduce((sum, v) => sum + Math.abs(v), 0);
  if (!total) return values.map(() => NaN);
  const unit = 10 ** decimals;
  const raw = values.map((v) => (Math.abs(v) / total) * 100 * unit);
  const floor = raw.map(Math.floor);
  let left = 100 * unit - floor.reduce((a, b) => a + b, 0);
  raw
    .map((v, i) => [v - floor[i]!, i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) floor[i]! += 1;
    });
  return floor.map((v) => v / unit);
}
