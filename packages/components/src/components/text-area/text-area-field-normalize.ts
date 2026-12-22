import {
  COUNT_MODE_ALIASES,
  DEFAULT_ROWS,
  DEFAULT_WARN_THRESHOLD,
  LABEL_PLACEMENTS,
  MAX_SAFE_COLS,
  MAX_SAFE_ROWS,
  MIN_SAFE_COLS,
  MIN_SAFE_ROWS,
  RESIZE_VALUES,
  VALIDATE_ON_VALUES,
  WRAP_VALUES,
  type WarTextAreaCountMode,
  type WarTextAreaLabelPlacement,
  type WarTextAreaLineLimitMode,
  type WarTextAreaResize,
  type WarTextAreaValidateOn,
  type WarTextAreaWrap,
} from './text-area-field-types.js';

/** Normalizes a row count into a finite positive integer within safe bounds. @exception default-path */
export function resolveRows(
  value: number | undefined,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional positive row limit (`minRows` / `maxRows`). @exception default-path */
export function resolveOptionalRows(
  value: number | undefined,
): number | undefined {
  if (
    value === undefined ||
    typeof value !== 'number' ||
    !Number.isFinite(value)
  )
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_ROWS) return MIN_SAFE_ROWS;
  if (floored > MAX_SAFE_ROWS) return MAX_SAFE_ROWS;
  return floored;
}

/** Normalizes an optional non-negative integer limit (length, lines, etc.). @exception default-path */
export function resolveNonNegativeLimit(
  value: number | undefined,
): number | undefined {
  if (
    value === undefined ||
    typeof value !== 'number' ||
    !Number.isFinite(value)
  )
    return undefined;
  const floored = Math.floor(value);
  return floored >= 0 ? floored : undefined;
}

/** Normalizes an optional positive integer limit (`maxLines`, `maxLineLength`). @exception default-path */
export function getPositiveLimit(
  value: number | undefined,
): number | undefined {
  if (
    value === undefined ||
    typeof value !== 'number' ||
    !Number.isFinite(value)
  )
    return undefined;
  const floored = Math.floor(value);
  return floored >= 1 ? floored : undefined;
}

/** Normalizes an optional column count into safe bounds. @exception default-path */
export function resolveCols(value: number | undefined): number | undefined {
  if (
    value === undefined ||
    typeof value !== 'number' ||
    !Number.isFinite(value)
  )
    return undefined;
  const floored = Math.floor(value);
  if (floored < MIN_SAFE_COLS) return undefined;
  if (floored > MAX_SAFE_COLS) return MAX_SAFE_COLS;
  return floored;
}

/** Resolves effective visible rows respecting `rows` and `minRows`. @exception default-path */
export function resolveVisibleRows(
  rows: number | undefined,
  minRows: number | undefined,
): number {
  const baseRows = resolveRows(rows, DEFAULT_ROWS);
  const floorRows = resolveOptionalRows(minRows);
  return floorRows !== undefined ? Math.max(baseRows, floorRows) : baseRows;
}

/** Resolves effective maximum rows when auto-grow is active. */
export function resolveMaxRows(
  visibleRows: number,
  maxRows: number | undefined,
): number | undefined {
  const limit = resolveOptionalRows(maxRows);
  if (limit === undefined) return undefined;
  return Math.max(visibleRows, limit);
}

/** Validates resize direction, defaulting to `vertical`. @exception default-path */
export function getNormalizedResize(value: string | undefined): WarTextAreaResize {
  if (value && RESIZE_VALUES.has(value)) return value as WarTextAreaResize;
  return 'vertical';
}

/** Validates wrap mode, defaulting to `soft`. @exception default-path */
export function resolveWrap(value: string | undefined): WarTextAreaWrap {
  if (value && WRAP_VALUES.has(value)) return value as WarTextAreaWrap;
  return 'soft';
}

/** Normalizes counting mode, defaulting to `grapheme`. @exception default-path */
export function resolveCountMode(
  value: string | undefined,
): WarTextAreaCountMode {
  if (!value) return 'grapheme';
  return COUNT_MODE_ALIASES[value.trim().toLowerCase()] ?? 'grapheme';
}

/** Normalizes line-limit mode, defaulting to `block`. @exception default-path */
export function resolveLineLimitMode(
  value: string | undefined,
): WarTextAreaLineLimitMode {
  return value === 'flag' ? 'flag' : 'block';
}

/** Normalizes validation timing, defaulting to `input`. @exception default-path */
export function resolveValidateOn(
  value: string | undefined,
): WarTextAreaValidateOn {
  if (value && VALIDATE_ON_VALUES.has(value)) {
    return value as WarTextAreaValidateOn;
  }
  return 'input';
}

/** Normalizes warning threshold ratio into `(0, 1]`, defaulting to `0.8`. @exception default-path */
export function resolveWarnThreshold(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_WARN_THRESHOLD;
  }
  if (value > 1 && value <= 100) return value / 100;
  if (value <= 0 || value > 1) return DEFAULT_WARN_THRESHOLD;
  return value;
}

/** Resolves label placement, letting `floatingLabel` override `'above'`. @exception default-path */
export function resolveLabelPlacement(
  labelPlacement: string | undefined,
  floatingLabel: boolean,
): WarTextAreaLabelPlacement {
  if (floatingLabel) return 'floating';
  if (labelPlacement && LABEL_PLACEMENTS.has(labelPlacement))
    return labelPlacement as WarTextAreaLabelPlacement;
  return 'above';
}

/** Resolves a font-family token or custom CSS stack. @exception default-path */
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

/** Resolves a line-height token or custom CSS line-height value. @exception default-path */
export function resolveLineHeight(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === 'normal') {
    return 'var(--war-line-height-normal, 1.5)';
  }
  if (trimmed === 'tight') return 'var(--war-line-height-tight, 1.25)';
  if (trimmed === 'relaxed') return 'var(--war-line-height-relaxed, 1.75)';
  return trimmed;
}

/** Resolves a font-size token or custom CSS font-size value. @exception default-path */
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
export function getClampedSelectionIndex(index: number, length: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(length, Math.floor(index)));
}

/** Safely coerces a default or incoming string value; returns `undefined` if invalid. @exception default-path */
export function getSafeString(value: unknown): string | undefined {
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
export function resolveDimension(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  let result = value;
  if (min !== undefined) result = Math.max(min, result);
  if (max !== undefined) result = Math.min(max, result);
  return result;
}

export { getPositiveLimit as normalizePositiveLimit };

export { getNormalizedResize as normalizeResize };

export { getClampedSelectionIndex as clampSelectionIndex };
