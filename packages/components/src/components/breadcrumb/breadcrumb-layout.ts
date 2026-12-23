import { getCollapsedTrail, limitForWidth } from './breadcrumb-collapse.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';
import { getActiveIndex } from './breadcrumb-navigation.js';

/** Executes measure for WarBreadcrumb. */
export function measure(host: BreadcrumbHost, label: string): number {
  let width = host.measureCache.get(label);
  if (width === undefined) {
    width = [...label].length;
    host.measureCache.set(label, width);
  }
  return width;
}

/** Computes width for WarBreadcrumb. */
export function getWidth(host: BreadcrumbHost): number {
  return host.containerWidth > 0 ? host.containerWidth : host.measured;
}

/** Computes hiddenCount for WarBreadcrumb. */
export function getHiddenCount(host: BreadcrumbHost): number {
  const items = host.trail;
  const index = getActiveIndex(host, items);
  return getEntries(host, items, index).reduce(
    (sum, entry) => sum + (entry.kind === 'gap' ? entry.hidden.length : 0),
    0,
  );
}

/** Executes entries for WarBreadcrumb. */
export function getEntries(host: BreadcrumbHost, items: readonly WarBreadcrumbItem[], currentIndex: number) {
  const width = host.width;
  const byWidth =
    width > 0
      ? limitForWidth(host.maxItemsByBreakpoint ?? {}, width)
      : undefined;
  const budget =
    host.responsive && width > 0
      ? Math.max(8, Math.floor(width / 8))
      : host.characterBudget;
  if (!host.collapse || host.expanded || host.overflowMode === 'scroll')
    return getCollapsedTrail(items, currentIndex, {
      maxItems: 0,
      before: 0,
      after: 0,
      characterBudget: 0,
    });
  return getCollapsedTrail(items, currentIndex, {
    maxItems: byWidth ?? host.maxItems,
    before: host.itemsBeforeCollapse,
    after: host.itemsAfterCollapse,
    characterBudget: budget,
  });
}

/** Executes listStyle for WarBreadcrumb. */
export function getListStyle(host: BreadcrumbHost): string {
  const gap = host.gap || undefined;
  const row = host.lineGap || undefined;
  const value = [
    row || gap ? `row-gap:${row ?? gap}` : '',
    gap ? `column-gap:${gap}` : '',
  ]
    .filter(Boolean)
    .join(';');
  return host.animated || host.transition !== 'none'
    ? `${value};--war-breadcrumb-duration:${host.animationDuration}ms`
    : value;
}
