export interface WarDayMeta {
  /** Colour tokens or class names for small dots under the number. */
  dots?: string[];
  badge?: string | number;
  price?: string;
  category?: string;
  tooltip?: string;
  holiday?: string | boolean;
  /** Numeric value drawn as heatmap intensity. */
  value?: number;
  className?: string;
}

export interface WarHeatmapOptions {
  steps?: number;
  scale?: 'linear' | 'log';
  legend?: boolean;
}

export interface WarDayCategory {
  label: string;
  className?: string;
}

/** Maps a value to a level 0..steps-1 within [min, max]. */
export function heatLevel(
  value: number,
  min: number,
  max: number,
  options: WarHeatmapOptions = {},
): number {
  const steps = Math.max(2, Math.min(options.steps ?? 5, 8));
  if (max <= min) return 0;
  const raw =
    options.scale === 'log'
      ? Math.log1p(Math.max(0, value - min)) / Math.log1p(max - min)
      : (value - min) / (max - min);
  return Math.max(0, Math.min(steps - 1, Math.floor(raw * steps)));
}

/** Plain text read by assistive technology for the annotations of one day. */
export function annotationText(
  meta: WarDayMeta | undefined,
  categories?: Record<string, WarDayCategory>,
): string {
  if (!meta) return '';
  return [
    typeof meta.holiday === 'string'
      ? meta.holiday
      : meta.holiday
        ? 'holiday'
        : '',
    meta.category ? (categories?.[meta.category]?.label ?? meta.category) : '',
    meta.badge !== undefined ? String(meta.badge) : '',
    meta.price ?? '',
    meta.tooltip ?? '',
  ]
    .filter(Boolean)
    .join(', ');
}
