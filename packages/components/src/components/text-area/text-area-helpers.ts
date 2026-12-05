export const DEFAULT_ROWS = 3;
export const MIN_SAFE_ROWS = 1;
export const MAX_SAFE_ROWS = 200;
export const MIN_SAFE_COLS = 1;
export const MAX_SAFE_COLS = 500;
export const KEYBOARD_RESIZE_STEP_PX = 16;

export type WarTextAreaResize = 'vertical' | 'horizontal' | 'both' | 'none';
export type WarTextAreaWrap = 'soft' | 'hard' | 'off';
export type WarTextAreaLabelPlacement = 'above' | 'inside' | 'floating';
export type WarTextAreaEventSource = 'user' | 'programmatic' | 'reset';

const RESIZE_VALUES = new Set<string>([
  'vertical',
  'horizontal',
  'both',
  'none',
]);
const WRAP_VALUES = new Set<string>(['soft', 'hard', 'off']);
const LABEL_PLACEMENTS = new Set<string>(['above', 'inside', 'floating']);

/** Normalizes a row count into a finite positive integer within safe bounds. */
export function normalizeRows(
  value: number | undefined,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional positive row limit (`minRows` / `maxRows`). */
export function normalizeOptionalRows(
  value: number | undefined,
): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional column count into safe bounds. */
export function normalizeCols(value: number | undefined): number | undefined {
  if (value === undefined || typeof value !== 'number' || !Number.isFinite(value))
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_COLS) return undefined;
  if (floored > MAX_SAFE_COLS) return MAX_SAFE_COLS;
  return floored;
}

/** Resolves effective visible rows respecting `rows` and `minRows`. */
export function resolveVisibleRows(
  rows: number | undefined,
  minRows: number | undefined,
): number {
  const baseRows = normalizeRows(rows, DEFAULT_ROWS);
  const floorRows = normalizeOptionalRows(minRows);
  return floorRows !== undefined ? Math.max(baseRows, floorRows) : baseRows;
}

/** Resolves effective maximum rows when auto-grow is active. */
export function resolveMaxRows(
  visibleRows: number,
  maxRows: number | undefined,
): number | undefined {
  const limit = normalizeOptionalRows(maxRows);
  if (limit === undefined) return undefined;
  return Math.max(visibleRows, limit);
}

/** Validates resize direction, defaulting to `vertical`. */
export function normalizeResize(value: string | undefined): WarTextAreaResize {
  if (value && RESIZE_VALUES.has(value)) return value as WarTextAreaResize;
  return 'vertical';
}

/** Validates wrap mode, defaulting to `soft`. */
export function normalizeWrap(value: string | undefined): WarTextAreaWrap {
  if (value && WRAP_VALUES.has(value)) return value as WarTextAreaWrap;
  return 'soft';
}

/** Resolves label placement, letting `floatingLabel` override `'above'`. */
export function resolveLabelPlacement(
  labelPlacement: string | undefined,
  floatingLabel: boolean,
): WarTextAreaLabelPlacement {
  if (floatingLabel) return 'floating';
  if (labelPlacement && LABEL_PLACEMENTS.has(labelPlacement))
    return labelPlacement as WarTextAreaLabelPlacement;
  return 'above';
}

/** Resolves a font-family token or custom CSS stack. */
export function resolveFontFamily(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'sans') {
    return "var(--war-text-area-font-family, var(--war-font-family, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', 'PingFang SC', 'Hiragino Sans', 'Yu Gothic', 'Malgun Gothic', sans-serif))";
  }
  if (trimmed === 'mono' || trimmed === 'monospace') {
    return "var(--war-font-family-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace)";
  }
  if (trimmed === 'serif') {
    return 'var(--war-font-family-serif, Georgia, Cambria, Times New Roman, serif)';
  }
  return trimmed;
}

/** Resolves a line-height token or custom CSS line-height value. */
export function resolveLineHeight(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'normal') {
    return 'var(--war-line-height-normal, 1.5)';
  }
  if (trimmed === 'tight') return 'var(--war-line-height-tight, 1.25)';
  if (trimmed === 'relaxed') return 'var(--war-line-height-relaxed, 1.75)';
  return trimmed;
}

/** Resolves a font-size token or custom CSS font-size value. */
export function resolveFontSize(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'md') {
    return 'var(--war-font-size-md, 1rem)';
  }
  if (trimmed === 'sm') return 'var(--war-font-size-sm, 0.875rem)';
  if (trimmed === 'lg') return 'var(--war-font-size-lg, 1.125rem)';
  return trimmed;
}

/** Clamps a caret/selection index into `[0, length]`. */
export function clampSelectionIndex(index: number, length: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(length, Math.floor(index)));
}

/** Safely coerces a default or incoming string value; returns `undefined` if invalid. */
export function safeString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

/** Parses a CSS pixel length (e.g. `120px` or `120`) into a finite number. */
export function parseCssPixels(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const match = value.trim().match(/^(\d+(?:\.\d+)?)(?:px)?$/i);
  if (!match) return undefined;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

/** Clamps a pixel dimension between optional min and max bounds. */
export function clampDimension(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  let result = value;
  if (min !== undefined) result = Math.max(min, result);
  if (max !== undefined) result = Math.min(max, result);
  return result;
}
