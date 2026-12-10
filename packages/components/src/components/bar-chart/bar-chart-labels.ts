/** Value labels of `war-bar-chart`: placement, fitting and collisions. */
import { nothing, svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { BarShape } from './bar-chart-layout.js';
import type {
  WarBarChartDataLabels,
  WarBarChartLabelStyle,
} from './bar-chart-types.js';

type Position = 'outside' | 'inside-end' | 'center' | 'inside-base';

export interface LabelOptions extends Omit<WarBarChartDataLabels, 'style'> {
  style?: WarBarChartLabelStyle;
  horizontal: boolean;
  /** Position used when none is given. */
  fallback: 'outside' | 'center';
  /** The value axis grows the other way. */
  reversed?: boolean;
  plot?: { x: number; y: number; width: number; height: number };
}

export interface LabelBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedLabel {
  shape: BarShape;
  lines: string[];
  position: Position;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  baseline: 'auto' | 'middle' | 'hanging';
  inside: boolean;
  box: LabelBox;
  visible: boolean;
  options: LabelOptions;
}

/** Anchor point and alignment of the label of one bar. */
export function labelSpot(
  shape: BarShape,
  options: LabelOptions,
): Pick<PlacedLabel, 'x' | 'y' | 'anchor' | 'baseline' | 'inside'> {
  const negative = shape.value < 0;
  const wanted =
    (negative ? options.negativePosition : undefined) ??
    options.position ??
    options.fallback;
  const position = wanted === 'auto' ? options.fallback : wanted;
  const gap = options.offset ?? 4;
  const inside = position !== 'outside';
  const { x, y, width, height } = shape;
  // Direction the bar grows in: +1 towards larger screen coordinates.
  const sign =
    (options.horizontal === negative ? -1 : 1) * (options.reversed ? -1 : 1);
  const length = options.horizontal ? width : height;
  const low = options.horizontal ? x : y;
  const end = sign > 0 ? low + length : low;
  const base = sign > 0 ? low : low + length;
  const along =
    position === 'center'
      ? low + length / 2
      : position === 'inside-base'
        ? base + sign * gap
        : end + (position === 'outside' ? sign * gap : -sign * gap);
  const forward =
    position === 'outside' || position === 'inside-base' ? sign : -sign;
  const centered = position === 'center';
  if (options.horizontal)
    return {
      x: along,
      y: y + height / 2,
      anchor: centered ? 'middle' : forward > 0 ? 'start' : 'end',
      baseline: 'middle',
      inside,
    };
  return {
    x: x + width / 2,
    y: along,
    anchor: 'middle',
    baseline: centered ? 'middle' : forward > 0 ? 'hanging' : 'auto',
    inside,
  };
}

const sizeOf = (options: LabelOptions) =>
  parseFloat(options.style?.fontSize ?? '') || 12;

function boxOf(
  spot: Pick<PlacedLabel, 'x' | 'y' | 'anchor' | 'baseline'>,
  lines: readonly string[],
  options: LabelOptions,
): LabelBox {
  const size = sizeOf(options);
  const width = Math.max(0, ...lines.map((l) => l.length)) * size * 0.6 + 4;
  const height = lines.length * size * 1.2;
  const x =
    spot.x -
    (spot.anchor === 'middle' ? width / 2 : spot.anchor === 'end' ? width : 0);
  const y =
    spot.y -
    (spot.baseline === 'middle'
      ? height / 2
      : spot.baseline === 'auto'
        ? height - 2
        : 0);
  return { x, y, width, height };
}

const within = (box: LabelBox, bar: BarShape, margin: number) =>
  box.width + margin * 2 <= bar.width && box.height + margin * 2 <= bar.height;

const overlaps = (a: LabelBox, b: LabelBox, pad: number) =>
  a.x < b.x + b.width + pad &&
  b.x < a.x + a.width + pad &&
  a.y < b.y + b.height + pad &&
  b.y < a.y + a.height + pad;

/** Applies auto placement and the overflow strategy to one label. */
function place(
  shape: BarShape,
  content: string[],
  options: LabelOptions,
): PlacedLabel {
  const margin = options.fitMargin ?? 2;
  const at = (position: Position, lines: string[]) => {
    const own = { ...options, position, negativePosition: position };
    const spot = labelSpot(shape, own);
    return { ...spot, position, lines, box: boxOf(spot, lines, options) };
  };
  const wanted =
    (shape.value < 0 ? options.negativePosition : undefined) ??
    options.position ??
    options.fallback;
  let chosen;
  let visible = true;
  if (wanted === 'auto') {
    const candidates = options.autoCandidates ?? [
      'inside-end',
      'outside',
      'center',
    ];
    const fits = (spot: ReturnType<typeof at>) => {
      if (spot.inside) return within(spot.box, shape, margin);
      const plot = options.plot;
      return (
        !plot ||
        (spot.box.y >= plot.y - 16 &&
          spot.box.x >= plot.x &&
          spot.box.x + spot.box.width <= plot.x + plot.width + 40)
      );
    };
    chosen = candidates.map((p) => at(p, content)).find(fits);
    if (!chosen) {
      chosen = at(candidates[0]!, content);
      visible = false;
    }
  } else chosen = at(wanted, content);
  if (visible && chosen.inside && !within(chosen.box, shape, margin)) {
    const mode = options.overflow ?? 'none';
    if (mode === 'hide') visible = false;
    else if (mode === 'outside') chosen = at('outside', content);
    else if (mode === 'truncate') {
      const chars = Math.floor(
        (shape.width - margin * 2 - 4) / (sizeOf(options) * 0.6),
      );
      const lines = content.map((line) =>
        line.length > chars
          ? `${line.slice(0, Math.max(0, chars - 1))}…`
          : line,
      );
      visible = chars > 1 && chosen.box.height <= shape.height;
      chosen = at(chosen.position, lines);
    }
  }
  return { ...chosen, shape, visible, options };
}

/** Positions every label, then clamps and resolves collisions. */
export function layoutLabels(
  shapes: readonly BarShape[],
  optionsOf: (shape: BarShape) => LabelOptions | undefined,
  text: (shape: BarShape) => string | string[],
): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  for (const shape of shapes) {
    const options = optionsOf(shape);
    if (!options) continue;
    const length = options.horizontal ? shape.width : shape.height;
    if (length < (options.minBarLength ?? 0)) continue;
    if (shape.value === 0 && options.showZero === false) continue;
    const content = [text(shape)].flat();
    if (content.every((line) => !line)) continue;
    const label = place(shape, content, options);
    const plot = options.plot;
    if (options.keepInPlot && plot) {
      const { box } = label;
      const dx =
        Math.max(0, plot.x - box.x) -
        Math.max(0, box.x + box.width - plot.x - plot.width);
      const dy =
        Math.max(0, plot.y - box.y) -
        Math.max(0, box.y + box.height - plot.y - plot.height);
      label.x += dx;
      label.y += dy;
      label.box = { ...box, x: box.x + dx, y: box.y + dy };
    }
    placed.push(label);
  }
  const mode = placed[0]?.options.collision;
  if (!mode || mode === 'none') return placed;
  const pad = placed[0]!.options.collisionPadding ?? 1;
  const order =
    placed[0]!.options.priority === 'order'
      ? placed
      : [...placed].sort(
          (a, b) => Math.abs(b.shape.value) - Math.abs(a.shape.value),
        );
  const kept: LabelBox[] = [];
  for (const label of order) {
    if (!label.visible) continue;
    const free = (box: LabelBox) =>
      !kept.some((other) => overlaps(box, other, pad));
    if (!free(label.box)) {
      // Shift away from the bar along the value direction only.
      const step = label.box.height + pad;
      const moved =
        mode === 'shift'
          ? [-1, -2, -3]
              .map((n) => ({ ...label.box, y: label.box.y + n * step }))
              .find(free)
          : undefined;
      if (!moved) {
        label.visible = false;
        continue;
      }
      label.y += moved.y - label.box.y;
      label.box = moved;
    }
    kept.push(label.box);
  }
  return placed;
}

export function renderLabels(
  labels: readonly PlacedLabel[],
  actions: {
    click: (shape: BarShape) => void;
    hover: (shape: BarShape) => void;
    emphasised: (shape: BarShape) => boolean;
  },
) {
  return labels.map((label) => {
    if (!label.visible) return nothing;
    const { options, shape, box } = label;
    const style = options.style ?? {};
    const auto = style.color === 'auto';
    const turn = options.rotation;
    // Extra lines grow away from the anchor, so the first one moves up.
    const extra = (label.lines.length - 1) * sizeOf(options) * 1.2;
    const y =
      label.y -
      (label.baseline === 'auto'
        ? extra
        : label.baseline === 'middle'
          ? extra / 2
          : 0);
    return svg`<g
      class="label ${options.interactive ? 'interactive' : ''} ${options.interactive && actions.emphasised(shape) ? 'emphasis' : ''}"
      transform=${turn ? `rotate(${turn} ${label.x} ${label.y})` : nothing}
      pointer-events=${options.interactive ? 'auto' : 'none'}
      @click=${options.interactive ? () => actions.click(shape) : undefined}
      @pointerenter=${options.interactive ? () => actions.hover(shape) : undefined}>${
        style.background
          ? svg`<rect class="label-box" x=${box.x - 2} y=${box.y - 1}
              width=${box.width + 4} height=${box.height + 2} rx="3"
              style=${styleMap({ fill: style.background })}></rect>`
          : nothing
      }<text class="value-label ${label.inside && !style.color && !style.background ? 'inside' : ''}"
        part="value-label" x=${label.x} y=${y}
        data-shape=${shape.id} data-value=${shape.value}
        data-auto=${auto ? (label.inside ? shape.id : '') : nothing}
        text-anchor=${label.anchor} dominant-baseline=${label.baseline}
        style=${styleMap({
          fill: auto ? '' : (style.color ?? ''),
          'font-size': style.fontSize ?? '',
          'font-weight': style.fontWeight ?? '',
        })}>${label.lines.map((line, i) =>
          i
            ? svg`<tspan x=${label.x} dy="1.2em">${line}</tspan>`
            : svg`<tspan>${line}</tspan>`,
        )}</text></g>`;
  });
}

type Rgb = [number, number, number];

const luminance = ([r, g, b]: Rgb) => {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export const contrastRatio = (a: Rgb, b: Rgb): number => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high! + 0.05) / (low! + 0.05);
};

const rgbOf = (value: string): Rgb | undefined => {
  const found = value.match(/^rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)/);
  return found
    ? [Number(found[1]), Number(found[2]), Number(found[3])]
    : undefined;
};

type Candidate = { token: string; ratio: number };

/** Colors `color: 'auto'` labels from the fill actually painted below them. */
export function paintContrast(root: ParentNode, minimum = 4.5): void {
  for (const text of root.querySelectorAll<SVGElement>('[data-auto]')) {
    const id = text.dataset.auto;
    const bar = id && root.querySelector(`.bar[data-id="${id}"]`);
    const fill = bar && rgbOf(getComputedStyle(bar).fill);
    if (!fill) {
      // Patterned or gradient fills have no single color: a halo keeps it readable.
      text.style.fill = 'var(--war-color-on-surface)';
      text.style.stroke = 'var(--war-color-surface)';
      text.style.paintOrder = 'stroke';
      continue;
    }
    // The theme's surface and text colors are the light and dark candidates.
    const [first, second] = [
      'var(--war-color-surface)',
      'var(--war-color-on-surface)',
    ].map((token) => {
      text.style.fill = token;
      const rgb = rgbOf(getComputedStyle(text).fill);
      return { token, ratio: rgb ? contrastRatio(rgb, fill) : 0 };
    }) as [Candidate, Candidate];
    const [best, other] =
      first.ratio >= second.ratio ? [first, second] : [second, first];
    text.style.fill = best.token;
    // A halo of the other color rescues a ratio below the minimum.
    const low = best.ratio < minimum;
    text.style.stroke = low ? other.token : '';
    text.style.paintOrder = low ? 'stroke' : '';
  }
}

/** Whole percentages that add up to exactly 100 (largest remainder). */
export function percentages(values: readonly number[], decimals = 0): number[] {
  const total = values.reduce((sum, v) => sum + Math.abs(v), 0);
  if (!total) return values.map(() => NaN);
  const unit = 10 ** decimals;
  const raw = values.map((v) => (Math.abs(v) / total) * 100 * unit);
  const floor = raw.map(Math.floor);
  let left = 100 * unit - floor.reduce((a, b) => a + b, 0);
  raw
    .map((v, i) => [v - floor[i]!, i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) floor[i]! += 1;
    });
  return floor.map((v) => v / unit);
}
