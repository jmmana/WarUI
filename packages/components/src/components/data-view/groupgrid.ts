import { registerDataViewFeatures } from './features.js';
import type { WarDataViewGroupOptions } from './grouping.js';
import type { WarDataViewGroupContext } from './types.js';

export interface WarDataViewSectionOptions {
  /** Columns of this section's grid. */
  columns?: number;
  /** Minimum item width in px; the grid fits as many columns as possible. */
  itemSize?: number;
}

const cssLength = (value: number | string): string =>
  typeof value === 'number' ? `${value}px` : value;

/** CSS custom properties for one section of a grouped grid layout. */
export function sectionStyle(
  group: WarDataViewGroupContext,
  options: WarDataViewGroupOptions | undefined,
): Record<string, string> {
  const style: Record<string, string> = {};
  if (options?.itemGap != null)
    style['--war-data-view-section-gap'] = cssLength(options.itemGap);
  const own = options?.sectionOptions?.(group);
  if (own?.columns)
    style['--war-data-view-columns'] = String(
      Math.max(1, Math.floor(own.columns)),
    );
  if (own?.itemSize)
    style['--war-data-view-section-columns'] =
      `repeat(auto-fill, minmax(${Math.max(1, own.itemSize)}px, 1fr))`;
  return style;
}

/** Spacing between sections, as an inline margin value. */
export const sectionGapFor = (
  options: WarDataViewGroupOptions | undefined,
): string | undefined =>
  options?.sectionGap == null ? undefined : cssLength(options.sectionGap);

registerDataViewFeatures({ sectionStyle, sectionGapFor });
