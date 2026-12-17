import {
  type Domain,
  type DomainOptions,
  type GradientStop,
  type LabelOptions,
  type LineStroke,
  type ResolvedSeries,
} from './line-chart-core-types.js';
import { formatNumber } from './line-chart-paths.js';

// ---- scales -----------------------------------------------------------------

/** Rounds a raw step to 1, 2 or 5 times a power of ten. */
export function getNiceStep(raw: number): number {
  const exp = Math.floor(Math.log10(raw));
  const base = 10 ** exp;
  const f = raw / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * base;
}

/** Automatic linear domain; every finite value fits, equal values still give a non-zero width. */
export function getNiceDomain(
  values: readonly number[],
  options: DomainOptions = {},
): Domain {
  const finite = values.filter((v) => Number.isFinite(v));
  let lo = finite.length ? Math.min(...finite) : 0;
  let hi = finite.length ? Math.max(...finite) : 1;
  if (options.includeZero) {
    lo = Math.min(lo, 0);
    hi = Math.max(hi, 0);
  }
  const fixedLo = options.min !== undefined && Number.isFinite(options.min);
  const fixedHi = options.max !== undefined && Number.isFinite(options.max);
  if (fixedLo) lo = options.min!;
  if (fixedHi) hi = options.max!;
  if (hi <= lo) {
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1;
    if (!fixedLo) lo -= pad;
    if (!fixedHi) hi += pad;
    if (hi <= lo) hi = lo + 1;
  }
  const count = Math.max(2, options.tickCount ?? 5);
  const step = getNiceStep((hi - lo) / count);
  const min = fixedLo ? lo : Math.floor(lo / step + 1e-9) * step;
  const max = fixedHi ? hi : Math.ceil(hi / step - 1e-9) * step;
  const ticks: number[] = [];
  const first = Math.ceil(min / step - 1e-9);
  for (let k = first; k * step <= max + step * 1e-9; k++)
    ticks.push(Number((k * step).toPrecision(12)));
  return { min, max, step, ticks };
}

/** Computes the stacked top value of each series at every category. */
export function getStackTopValues(
  series: readonly ResolvedSeries[],
  count: number,
): Map<string, (number | null)[]> {
  const out = new Map<string, (number | null)[]>();
  const groups = new Map<string, ResolvedSeries[]>();
  for (const s of series)
    if (s.stack && s.visible) {
      const list = groups.get(s.stack.id ?? 'stack') ?? [];
      list.push(s);
      groups.set(s.stack.id ?? 'stack', list);
    }
  for (const list of groups.values()) {
    const percent = list[0]!.stack!.mode === 'percent';
    const together = list[0]!.stack!.negatives === 'together';
    const pos: number[] = Array.from({ length: count }, () => 0);
    const neg: number[] = Array.from({ length: count }, () => 0);
    const total = Array.from({ length: count }, (_, i) =>
      list.reduce((a, s) => a + Math.abs(s.points[i]?.value ?? 0), 0),
    );
    for (const s of list) {
      const tops = s.points.map((p, i) => {
        const v = p?.value ?? 0;
        const scaled = percent ? (total[i] ? (v / total[i]) * 100 : 0) : v;
        if (together || scaled >= 0) return (pos[i] = pos[i]! + scaled);
        return (neg[i] = neg[i]! + scaled);
      });
      out.set(
        s.id,
        tops.map((t, i) =>
          s.points[i]?.value === null && s.missing === 'gap' ? null : t,
        ),
      );
    }
  }
  return out;
}

/** Formats one tick; a throwing formatter falls back to the default label. */
export function formatTick(
  value: number,
  index: number,
  ticks: readonly number[],
  step: number,
  locale: string | undefined,
  labels: LabelOptions = {},
): string {
  let text: string | undefined;
  if (labels.formatter) {
    try {
      text = String(labels.formatter(value, index, ticks));
    } catch {
      text = undefined;
    }
  }
  if (text === undefined) {
    const digits =
      labels.decimals ??
      Math.min(6, Math.max(0, Math.ceil(-Math.log10(step || 1))));
    let body: string;
    try {
      body = new Intl.NumberFormat(locale, {
        minimumFractionDigits: labels.decimals ?? 0,
        maximumFractionDigits: digits,
      }).format(value);
    } catch {
      body = String(value);
    }
    text = `${labels.prefix ?? ''}${body}${labels.suffix ?? ''}`;
  }
  return text;
}

/** Vertical user-space gradient stops (0 = plot top) for value based stroke colours; undefined when none apply. */
export function getValueStops(
  stroke: LineStroke,
  domain: { min: number; max: number },
): GradientStop[] | undefined {
  const off = (v: number): number =>
    Math.min(1, Math.max(0, (domain.max - v) / (domain.max - domain.min)));
  if (stroke.valueGradient?.length)
    return [...stroke.valueGradient]
      .sort((a, b) => b.value - a.value)
      .map((s) => ({ offset: off(s.value), color: s.color }));
  if (stroke.threshold) {
    const o = off(stroke.threshold.value);
    return [
      { offset: 0, color: stroke.threshold.above },
      { offset: o, color: stroke.threshold.above },
      { offset: o, color: stroke.threshold.below },
      { offset: 1, color: stroke.threshold.below },
    ];
  }
  if (stroke.bands?.length) {
    const out: (GradientStop & { at: number })[] = [];
    stroke.bands.forEach((b, at) => {
      const hi = off(b.to ?? domain.max);
      const lo = off(b.from ?? domain.min);
      out.push(
        { offset: hi, color: b.color, at },
        { offset: lo, color: b.color, at },
      );
    });
    return out
      .sort((x, y) => x.offset - y.offset || y.at - x.at)
      .map(({ offset, color }) => ({ offset, color }));
  }
  return undefined;
}

export { getNiceStep as niceStep };

export { getNiceDomain as niceDomain };

export { getStackTopValues as stackTops };

export { getValueStops as valueStops };
