/** Value-based encoding of `war-bar-chart`: thresholds, scales, rules and ranks. */
import { ruleFor } from './bar-chart-encoding.js';
import { readPath } from './bar-chart-layout.js';
import type {
  WarBarChartEncoding,
  WarBarChartBarStyle,
} from './bar-chart-types.js';

export interface EncodedBar {
  id: string;
  category: number;
  value: number;
  datum: unknown;
}

export type Encoded = WarBarChartBarStyle & { label?: string };

export const patternKinds = [
  'diagonal',
  'dots',
  'horizontal',
  'vertical',
  'backslash',
  'grid',
] as const;

/** `token:name` becomes the theme color variable. */
export function color(value: string): string {
  return value.startsWith('token:')
    ? `var(--war-color-${value.slice(6)})`
    : value;
}

const mix = (from: string, to: string, share: number) =>
  `color-mix(in srgb, ${color(to)} ${Math.round(share * 100)}%, ${color(from)})`;

function scaleColor(
  value: number,
  all: number[],
  scale: NonNullable<WarBarChartEncoding['scale']>,
): string {
  const colors = scale.colors ?? [
    'token:surface',
    ...(scale.type === 'diverging' ? ['token:surface'] : []),
    'token:primary',
  ];
  let [low, high] = scale.domain ?? [Math.min(...all), Math.max(...all)];
  if (scale.clamp === false) {
    if (value > high) return color(scale.overflowColor ?? 'token:danger');
    if (value < low) return color(scale.underflowColor ?? 'token:secondary');
  }
  const at = Math.max(low, Math.min(high, value));
  const first = colors[0]!;
  const last = colors.at(-1)!;
  if (scale.type === 'diverging') {
    const mid = scale.mid ?? 0;
    const middle = colors[1]!;
    if (scale.symmetric) {
      const reach = Math.max(high - mid, mid - low);
      [low, high] = [mid - reach, mid + reach];
    }
    return at < mid
      ? mix(middle, first, (mid - at) / (mid - low || 1))
      : mix(middle, last, (at - mid) / (high - mid || 1));
  }
  let share = (at - low) / (high - low || 1);
  const steps = scale.steps ?? 4;
  if (scale.type === 'quantize')
    share = Math.min(steps - 1, Math.floor(share * steps)) / (steps - 1 || 1);
  if (scale.type === 'quantile') {
    const sorted = [...all].sort((a, b) => a - b);
    const bin = Math.floor((sorted.indexOf(value) * steps) / sorted.length);
    share = bin / (steps - 1 || 1);
  }
  return mix(first, last, share);
}

/** Ids of the `count` largest (or smallest) bars; ties at the edge are kept. */
function ranked(
  bars: readonly EncodedBar[],
  count: number,
  sign: 1 | -1,
  score: (bar: EncodedBar) => number,
): Set<string> {
  const sorted = [...bars].sort((a, b) => sign * (score(b) - score(a)));
  const edge = sorted[Math.min(count, sorted.length) - 1];
  if (!edge || count <= 0) return new Set();
  return new Set(
    sorted
      .filter((bar) => sign * (score(bar) - score(edge)) >= 0)
      .map((bar) => bar.id),
  );
}

interface EncodeContext {
  options: WarBarChartEncoding;
  values: number[];
  totals: Map<number, number>;
  top: Set<string>;
  bottom: Set<string>;
  ranking: boolean;
}

/** Applies a colour and label to an encoding. */
function setEncoding(out: Encoded, value: string | undefined, label?: string) {
  if (value) out.color = color(value);
  if (label) out.label = label;
}

/** Applies the threshold colour of a value. */
function applyThreshold(
  out: Encoded,
  value: number,
  options: WarBarChartEncoding,
) {
  const limit = options.threshold;
  if (!limit) return;
  const above =
    limit.inclusive === false ? value > limit.value : value >= limit.value;
  setEncoding(
    out,
    above ? (limit.above ?? 'token:success') : (limit.below ?? 'token:danger'),
    above
      ? (limit.aboveLabel ?? `≥ ${limit.value}`)
      : (limit.belowLabel ?? `< ${limit.value}`),
  );
}

/** Applies the target colour of a bar from the target field of its datum. */
function applyTarget(
  out: Encoded,
  bar: EncodedBar,
  options: WarBarChartEncoding,
) {
  if (!options.target) return;
  const { value } = bar;
  const goal = Number(readPath(bar.datum, options.target.key));
  if (!Number.isFinite(goal) || goal === 0)
    setEncoding(out, 'token:secondary', 'no target');
  else
    setEncoding(
      out,
      value / goal >= 1
        ? (options.target.above ?? 'token:success')
        : (options.target.below ?? 'token:warning'),
      `${Math.round((value / goal) * 100)}% of target`,
    );
}

/** Applies the top, bottom and de-emphasis encoding of a bar. */
function applyRanking(out: Encoded, bar: EncodedBar, ctx: EncodeContext) {
  const { options } = ctx;
  if (!ctx.ranking) return;
  const best = ctx.top.has(bar.id);
  const worst = !best && ctx.bottom.has(bar.id);
  if (best) {
    setEncoding(out, options.top?.color, 'top');
    out.outline = true;
  } else if (worst) {
    setEncoding(out, options.bottom?.color, 'bottom');
    out.outline = true;
  } else if (options.deemphasize === 'desaturate')
    out.filter = 'saturate(0.15)';
  else out.opacity = 0.35;
}

/** Encodes one bar from every rule of the options. */
function computeBar(bar: EncodedBar, ctx: EncodeContext): Encoded {
  const { options, values, totals } = ctx;
  const out: Encoded = {};
  const { value } = bar;
  if (options.scale) setEncoding(out, scaleColor(value, values, options.scale));
  applyThreshold(out, value, options);
  const band = options.bands?.find(
    (b) => value >= (b.from ?? -Infinity) && value < (b.to ?? Infinity),
  );
  if (band) setEncoding(out, band.color, band.label);
  if (options.negative && value < 0)
    setEncoding(out, options.negative.color ?? 'token:danger', 'negative');
  if (options.negative?.zeroColor && value === 0)
    setEncoding(out, options.negative.zeroColor, 'zero');
  applyTarget(out, bar, options);
  const rule = ruleFor(value, options.rules ?? []);
  if (rule) {
    setEncoding(out, rule.color, rule.label);
    if (rule.pattern) out.pattern = rule.pattern;
  }
  applyRanking(out, bar, ctx);
  Object.assign(
    out,
    options.style?.(bar.datum, {
      value,
      stackTotal: totals.get(bar.category)!,
    }),
  );
  return out;
}

/** Style of every bar. Later layers win, property by property. */
export function computeBars(
  bars: readonly EncodedBar[],
  options: WarBarChartEncoding,
  stacked = false,
): Map<string, Encoded> {
  const values = bars.map((bar) => bar.value);
  const totals = new Map<number, number>();
  for (const bar of bars)
    totals.set(bar.category, (totals.get(bar.category) ?? 0) + bar.value);
  const score = (bar: EncodedBar) =>
    stacked && options.rankStacks ? totals.get(bar.category)! : bar.value;
  const ctx: EncodeContext = {
    options,
    values,
    totals,
    top: ranked(bars, options.top?.count ?? 0, 1, score),
    bottom: ranked(bars, options.bottom?.count ?? 0, -1, score),
    ranking: Boolean(options.top || options.bottom),
  };
  return new Map(bars.map((bar) => [bar.id, computeBar(bar, ctx)]));
}

/** Gives every distinct class its own pattern, so color is not needed. */
export function classPatterns(styles: Map<string, Encoded>): void {
  const classes: string[] = [];
  for (const style of styles.values()) {
    const name = style.label ?? style.color;
    if (!name) continue;
    if (!classes.includes(name)) classes.push(name);
    style.pattern ??= patternKinds[classes.indexOf(name) % patternKinds.length];
  }
}

export { computeBars as encodeBars };
