import { BACK_TO_TOP_SAMPLING_METHODS, type WarBackToTopSampling, type WarBackToTopCountSummary, type WarBackToTopWindowResult } from './back-to-top-health-types.js';

export const numberFormatCache = new Map<string, Intl.NumberFormat>();

/** Returns a shared `Intl.NumberFormat`; invalid locales fall back to the runtime default. */
export function getSharedBackToTopNumberFormat(
  locale: string | undefined,
): Intl.NumberFormat {
  const key = locale ?? '';
  let cached = numberFormatCache.get(key);
  if (!cached) {
    try {
      cached = new Intl.NumberFormat(locale || undefined);
    } catch {
      cached = new Intl.NumberFormat();
    }
    numberFormatCache.set(key, cached);
  }
  return cached;
}

/** Formats the summarised text of a count for the given method. */
function formatCountText(
  method: WarBackToTopSampling,
  n: number,
  limit: number,
  formatter: Intl.NumberFormat,
): string {
  if (method === 'cap') return `${formatter.format(limit)}+`;
  if (method === 'compact') {
    const units = ['', 'k', 'M', 'B', 'T'];
    const tier = Math.min(Math.floor(Math.log10(n) / 3), units.length - 1);
    const scaled = Math.floor((n / 1000 ** tier) * 10) / 10;
    return `≈${scaled}${units[tier]}`;
  }
  if (method === 'window') return `1–${formatter.format(limit)} / ${formatter.format(n)}`;
  const digits = Math.floor(Math.log10(n)) + 1;
  const step = 10 ** Math.max(0, digits - 2);
  return `≈${formatter.format(Math.round(n / step) * step)}`;
}

/**
 * Summarises a very large count above `maxPoints`:
 * - `cap`: `${maxPoints}+` (exact lower bound).
 * - `compact`: `≈1.2M` (truncated to one decimal, never rounded up).
 * - `round`: `≈1,200,000` (rounded to two significant digits).
 * - `window`: `1–${maxPoints} / ${n}` (explicit visible window of total).
 * Counts at or below `maxPoints` (or when `maxPoints <= 0`) are returned exact.
 */
export function computeBackToTopCountSummary(
  n: number,
  options: { maxPoints?: number; sampling?: string; locale?: string } = {},
): WarBackToTopCountSummary {
  const method = (BACK_TO_TOP_SAMPLING_METHODS as readonly string[]).includes(
    options.sampling ?? '',
  )
    ? (options.sampling as WarBackToTopSampling)
    : 'cap';
  const exact = String(n);
  const limit = Math.trunc(Number(options.maxPoints));
  if (!Number.isFinite(n) || !(limit > 0) || n <= limit)
    return { summarised: false, text: exact, exact, hidden: 0, method };
  const hidden = Math.max(0, n - limit);
  const formatter = getSharedBackToTopNumberFormat(options.locale);
  return {
    summarised: true,
    text: formatCountText(method, n, limit, formatter),
    exact,
    hidden,
    method,
  };
}

export { computeBackToTopCountSummary as summariseBackToTopCount };

/** Returns `limit` evenly spaced sections and the exact count of hidden ones. */
function getSampledSections<T>(items: readonly T[], limit: number): WarBackToTopWindowResult<T> {
  const total = items.length;
  const sampled: T[] = [];
  const stride = (total - 1) / Math.max(1, limit - 1);
  for (let i = 0; i < limit; i += 1) {
    const idx = Math.min(total - 1, Math.round(i * stride));
    sampled.push(items[idx]!);
  }
  const hidden = total - sampled.length;
  return {
    visible: sampled,
    total,
    hidden,
    offset: 0,
    summarised: true,
    method: 'sample',
    summaryText: `Sampled ${sampled.length} of ${total} sections (${hidden} hidden)`,
  };
}

/**
 * Windows or uniformly samples a large section/marker dataset so rendering
 * stays bounded while always reporting the exact count of hidden items.
 */
export function computeBackToTopWindow<T>(
  items: readonly T[],
  options: {
    maxPoints?: number;
    offset?: number;
    method?: 'window' | 'sample';
  } = {},
): WarBackToTopWindowResult<T> {
  const total = items.length;
  const method = options.method === 'sample' ? 'sample' : 'window';
  const limit = Math.trunc(Number(options.maxPoints));
  if (!(limit > 0) || total <= limit) {
    return {
      visible: items,
      total,
      hidden: 0,
      offset: 0,
      summarised: false,
      method,
      summaryText:
        total === 0 ? 'No sections' : `Showing all ${total} sections`,
    };
  }
  if (method === 'sample') return getSampledSections(items, limit);
  const maxOffset = Math.max(0, total - limit);
  const offset = Math.min(
    maxOffset,
    Math.max(0, Math.trunc(Number(options.offset) || 0)),
  );
  const visible = items.slice(offset, offset + limit);
  const hidden = total - visible.length;
  return {
    visible,
    total,
    hidden,
    offset,
    summarised: true,
    method,
    summaryText: `Showing ${offset + 1}–${offset + visible.length} of ${total} sections (${hidden} hidden)`,
  };
}

export { computeBackToTopWindow as windowBackToTopSections };


/**
 * True when a raw numeric value cannot be used as a non-negative integer
 * (`NaN`, `Infinity`, negative numbers, non-numeric strings or objects).
 * `null`, `undefined` and empty strings represent absent values, not invalid ones.
 */
export function isInvalidBackToTopValue(raw: unknown): boolean {
  if (raw === null || raw === undefined || raw === '') return false;
  if (typeof raw === 'number')
    return !Number.isFinite(raw) || !Number.isInteger(raw) || raw < 0;
  if (typeof raw === 'string') return !/^\s*\d+\s*$/.test(raw);
  return true;
}