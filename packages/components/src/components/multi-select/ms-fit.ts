/** Responsive chip auto-fit and tag ordering for WarMultiSelect. */

/** How many chips fit in `available` px, keeping room for the "+n" chip. */
export function msFitCount(
  widths: readonly number[],
  available: number,
  gap: number,
  moreWidth: number,
): number {
  const total = (n: number) =>
    widths.slice(0, n).reduce((s, w) => s + w, 0) + gap * Math.max(0, n - 1);
  if (total(widths.length) <= available) return widths.length;
  let n = widths.length;
  while (n > 0 && total(n) + gap + moreWidth > available) n--;
  return n;
}

export type MsTagOrder = 'selection' | 'reverse' | 'alphabetical' | 'custom';

/** Orders the selected values for display without changing the value array. */
export function msOrderTags<T>(
  values: readonly T[],
  label: (value: T) => string,
  strategy: MsTagOrder,
  options: { locale?: string; compare?: (a: T, b: T) => number } = {},
): T[] {
  const out = [...values];
  if (strategy === 'reverse') return out.reverse();
  if (strategy === 'alphabetical') {
    const c = new Intl.Collator(options.locale, {
      numeric: true,
      sensitivity: 'base',
    });
    return out.sort((a, b) => c.compare(label(a), label(b)));
  }
  if (strategy === 'custom' && options.compare)
    return out.sort(options.compare);
  return out;
}
