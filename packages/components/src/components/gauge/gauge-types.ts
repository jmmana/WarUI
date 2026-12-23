export type WarGaugeType = 'radial' | 'linear';
export type WarGaugeRenderer = 'svg' | 'canvas' | 'auto';
/** `renderer="auto"` switches to canvas above this many drawn primitives. */
export const GAUGE_CANVAS_THRESHOLD = 150;
export type WarGaugeVariant =
  | 'full'
  | 'semicircle'
  | 'arch'
  | 'quadrant-tl'
  | 'quadrant-tr'
  | 'quadrant-bl'
  | 'quadrant-br';
export type WarGaugePreset =
  | 'modern-ring'
  | 'classic-dial'
  | 'semicircle-kpi'
  | 'segmented-led'
  | 'linear-meter';
export type WarGaugeCap = 'butt' | 'round' | 'square';
export type WarGaugeSize = 'sm' | 'md' | 'lg' | 'xl';
export type WarGaugeNeedle = 'tapered' | 'line' | 'arrow' | 'triangle';
export type WarGaugeEasing = 'linear' | 'ease-out' | 'ease-in-out' | 'spring';
export type WarGaugeColor =
  'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type WarGaugeTheme = 'auto' | 'light' | 'dark';
export type WarGaugePattern = 'none' | 'stripes' | 'dots' | 'crosshatch';

export interface WarGaugeRange {
  start: number;
  end: number;
  color?: string;
  label?: string;
  pattern?: WarGaugePattern;
}
export interface WarGaugeRing {
  value: number;
  color?: string;
  label?: string;
}
export interface WarGaugeStop {
  /** 0-1 position along the scale. */
  offset: number;
  color: string;
}
export interface WarGaugeMarker {
  value: number;
  label?: string;
  color?: string;
  shape?: 'line' | 'dot' | 'triangle';
}
export interface WarGaugeValueDetail {
  value: number | null;
}
export interface WarGaugeRangeDetail {
  value: number;
  range: WarGaugeRange | null;
  previous: WarGaugeRange | null;
}
export interface WarGaugeThresholdDetail {
  value: number;
  threshold: number;
  direction: 'up' | 'down';
}
export interface WarGaugeOverflowDetail {
  value: number;
  bound: 'min' | 'max';
}
export interface WarGaugeLocaleDetail {
  locale: string;
  direction: 'ltr' | 'rtl';
}
