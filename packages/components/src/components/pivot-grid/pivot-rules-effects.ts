import type { WarPivotGridColorScaleRule, PivotCellEffects, WarPivotGridDataBarRule, WarPivotGridIconSetRule } from './pivot-rules-types.js';
import { type Stats, anchorValue, matchOp } from './pivot-rules-match.js';
import { parseColor, mixRgb, css, contrastText } from './pivot-rules-color.js';
import { ICON_SETS } from './pivot-rules-icons.js';

export function scaleEffect(
  r: WarPivotGridColorScaleRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const min = r.min ?? { kind: 'min' as const, color: 'Canvas' };
  const max = r.max ?? { kind: 'max' as const, color: 'Highlight' };
  const stops: { v: number; color: string }[] = [
    { v: anchorValue(min, s), color: min.color ?? 'Canvas' },
    ...(r.mid
      ? [{ v: anchorValue(r.mid, s), color: r.mid.color ?? 'Canvas' }]
      : []),
    { v: anchorValue(max, s), color: max.color ?? 'Highlight' },
  ];
  const first = stops[0] as { v: number; color: string };
  const last = stops[stops.length - 1] as { v: number; color: string };
  let bg = first.color;
  let rgb: [number, number, number] | undefined = parseColor(first.color);
  if (x >= last.v && last.v > first.v) {
    bg = last.color;
    rgb = parseColor(last.color);
  } else if (x > first.v && last.v > first.v) {
    let i = 0;
    while (i < stops.length - 2 && x > (stops[i + 1] as { v: number }).v) i++;
    const a = stops[i] as { v: number; color: string };
    const b = stops[i + 1] as { v: number; color: string };
    const t =
      b.v === a.v ? 0 : Math.min(1, Math.max(0, (x - a.v) / (b.v - a.v)));
    const tt = r.interpolation === 'step' ? (t < 0.5 ? 0 : 1) : t;
    const ca = parseColor(a.color);
    const cb = parseColor(b.color);
    if (ca && cb) {
      rgb = mixRgb(ca, cb, tt);
      bg = css(rgb);
    } else {
      bg =
        tt <= 0
          ? a.color
          : tt >= 1
            ? b.color
            : `color-mix(in srgb, ${a.color} ${Math.round((1 - tt) * 100)}%, ${b.color})`;
      rgb = undefined;
    }
  }
  const style: Record<string, string> = { background: bg };
  if (r.autoContrastText && rgb) style['color'] = contrastText(rgb);
  return { style };
}


export function barEffect(
  r: WarPivotGridDataBarRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const lo = r.minLength ?? 0;
  const hi = r.maxLength ?? 100;
  const mixed = s.min < 0 && s.max > 0;
  const axis = r.axis ?? 'automatic';
  const maxMag = Math.max(Math.abs(s.max), Math.abs(s.min)) || 1;
  const negFrac =
    mixed && axis !== 'min'
      ? Math.abs(s.min) / (Math.abs(s.min) + Math.max(s.max, 0))
      : 0;
  const zeroAt = axis === 'min' ? 0 : negFrac * 100;
  const span = axis === 'min' ? s.max - s.min || 1 : 0;
  const side = axis === 'min' ? 100 : x < 0 ? zeroAt : 100 - zeroAt;
  const frac =
    axis === 'min'
      ? (x - s.min) / span
      : Math.abs(x) / (mixed ? (x < 0 ? Math.abs(s.min) : s.max) : maxMag);
  const size = Math.max(
    0,
    Math.min(
      side,
      (lo + (hi - lo) * Math.min(1, Math.abs(frac))) * (side / 100),
    ),
  );
  const negative = x < 0;
  return {
    bar: {
      start: negative ? zeroAt - size : zeroAt,
      size,
      color: negative
        ? (r.negativeColor ?? 'var(--war-color-error, Mark)')
        : (r.positiveColor ?? 'var(--war-color-primary, Highlight)'),
      negative,
      rtl:
        r.direction === 'rtl'
          ? true
          : r.direction === 'context'
            ? 'context'
            : false,
      fill: r.fill ?? 'solid',
      showValue: r.showValue !== false,
    },
  };
}


export function iconEffect(
  r: WarPivotGridIconSetRule,
  x: number,
  s: Stats,
): Partial<PivotCellEffects> {
  const set = ICON_SETS[r.iconSet ?? 'arrows'] ?? {};
  const bands = r.reverseOrder ? [...r.bands].reverse() : r.bands;
  for (const b of bands) {
    if (
      matchOp(b.operator, x, b.value, b.value2, false, s, undefined) ||
      b.value === undefined
    ) {
      const def = set[b.icon];
      return {
        icon: {
          id: b.icon,
          label: b.label,
          iconOnly: !!r.iconOnly,
          ...(def ? { def } : {}),
        },
      };
    }
  }
  return {};
}
