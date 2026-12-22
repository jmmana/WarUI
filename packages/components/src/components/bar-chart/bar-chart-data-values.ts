/** Value coercion, category text, ordering and aggregation of the `war-bar-chart` data pipeline. */
import type {
  DataDiagnostic,
  PipelineInput,
  WarBarChartCoerce,
} from './bar-chart-data.js';
import type { WarBarChartRow } from './bar-chart-types.js';

const isEmptyRaw = (raw: unknown) =>
  raw === null || raw === undefined || raw === '';

/** Why a raw value is not a usable number, or `null` when it is. */
export function getReason(
  raw: unknown,
  coerce: WarBarChartCoerce | undefined,
): { value: number | null; reason?: DataDiagnostic['reason'] } {
  if (isEmptyRaw(raw)) return { value: null };
  if (typeof coerce === 'function') {
    const value = coerce(raw);
    return value !== null && Number.isFinite(value)
      ? { value }
      : { value: null, reason: 'not-numeric' };
  }
  if (typeof raw === 'string') {
    if (coerce === 'strict') return { value: null, reason: 'string-rejected' };
    const text = coerce === 'number' ? raw.replace(/[,\s_]/g, '') : raw;
    if (!text.trim()) return { value: null, reason: 'not-numeric' };
    const value = Number(text);
    if (Number.isNaN(value)) return { value: null, reason: 'not-numeric' };
    if (!Number.isFinite(value)) return { value: null, reason: 'infinite' };
    return { value };
  }
  const value = Number(raw);
  if (Number.isNaN(value)) return { value: null, reason: 'not-a-number' };
  if (!Number.isFinite(value)) return { value: null, reason: 'infinite' };
  return { value };
}

/** Formats the category. */
export const formatCategory = (raw: unknown): string => {
  if (raw instanceof Date) return raw.toISOString().slice(0, 10);
  return typeof raw === 'string' || typeof raw === 'number' ? `${raw}` : '';
};

/** Computes the text. */
export const computeText = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true });

/** Computes the total. */
export const computeTotal = (row: WarBarChartRow): number =>
  row.values.reduce<number>((sum, v) => sum + (v ?? 0), 0);

/** Computes the reduce. */
export function computeReduce(
  values: number[],
  how: PipelineInput['aggregate'],
): number {
  if (how === 'count') return values.length;
  if (how === 'min') return Math.min(...values);
  if (how === 'max') return Math.max(...values);
  const sum = values.reduce((a, b) => a + b, 0);
  return how === 'mean' ? sum / values.length : sum;
}
