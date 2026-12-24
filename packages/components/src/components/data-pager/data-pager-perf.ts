/** Performance and reliability helpers for WarDataPager. */
import { watched } from './data-pager-size.js';

export function observedDataPagerCount(): number {
  return watched.size;
}

/**
 * At most `max` page numbers out of `count`: a window around `current` that
 * always keeps the first and last page, and says how many were left out.
 */
export function windowDataPages(
  count: number,
  current: number,
  max: number,
  base = 1,
): { pages: number[]; omitted: number } {
  const last = count - 1 + base;
  if (max <= 0 || count <= max)
    return {
      pages: Array.from({ length: count }, (_, i) => i + base),
      omitted: 0,
    };
  const inner = Math.max(1, max - 2);
  const start = Math.max(
    base + 1,
    Math.min(current - Math.floor(inner / 2), last - inner),
  );
  const pages = [
    base,
    ...Array.from({ length: inner }, (_, i) => start + i).filter(
      (page) => page > base && page < last,
    ),
    last,
  ];
  return { pages, omitted: count - pages.length };
}

/** Mounts and removes pagers `cycles` times and reports what stayed behind. */
export function runDataPagerMountCycles(
  container: HTMLElement,
  cycles: number,
): { cycles: number; leftoverNodes: number; leftoverObservers: number } {
  const before = container.childElementCount;
  const observers = observedDataPagerCount();
  for (let i = 0; i < cycles; i++) {
    const pager = container.ownerDocument.createElement('war-data-pager');
    pager.setAttribute('total', '100');
    pager.setAttribute('compact-below', '300');
    container.append(pager);
    pager.remove();
  }
  return {
    cycles,
    leftoverNodes: container.childElementCount - before,
    leftoverObservers: observedDataPagerCount() - observers,
  };
}

/** Attribute sets covering the states worth a visual regression snapshot. */
export const WAR_DATA_PAGER_REFERENCE_STATES: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  default: { total: '95' },
  numbered: { total: '500', numbered: '', page: '10' },
  loading: { total: '95', loading: '' },
  error: { total: '95', error: 'Could not load this page' },
  empty: { total: '0' },
  invalid: { total: '-5' },
  unknown: { 'has-next': '' },
};

// Names published in 2.0.0.
export { syncDataPagerSize as observeDataPagerSize } from './data-pager-size.js';
