/** Label placement, fitting and collisions of `war-bar-chart`. */
import type { BarShape } from './bar-chart-layout.js';
import { computeSpot } from './bar-chart-labels-spot.js';
import type {
  LabelBox,
  LabelOptions,
  PlacedLabel,
  Position,
} from './bar-chart-labels-spot.js';

type Spot = ReturnType<typeof computeSpot> & {
  position: Position;
  lines: string[];
  box: LabelBox;
};

/** Measures the of. */
export const measureOf = (options: LabelOptions) =>
  parseFloat(options.style?.fontSize ?? '') || 12;

function computeOf(
  spot: Pick<PlacedLabel, 'x' | 'y' | 'anchor' | 'baseline'>,
  lines: readonly string[],
  options: LabelOptions,
): LabelBox {
  const size = measureOf(options);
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

const isWithin = (box: LabelBox, bar: BarShape, margin: number) =>
  box.width + margin * 2 <= bar.width && box.height + margin * 2 <= bar.height;

const isOverlapping = (a: LabelBox, b: LabelBox, pad: number) =>
  a.x < b.x + b.width + pad &&
  b.x < a.x + a.width + pad &&
  a.y < b.y + b.height + pad &&
  b.y < a.y + a.height + pad;

/** Picks the first auto candidate that fits, or the wanted position. */
function resolveSpot(
  shape: BarShape,
  content: string[],
  options: LabelOptions,
  at: (position: Position, lines: string[]) => Spot,
  wanted: Position | 'auto',
): { chosen: Spot; visible: boolean } {
  const margin = options.fitMargin ?? 2;
  if (wanted !== 'auto') return { chosen: at(wanted, content), visible: true };
  const candidates = options.autoCandidates ?? [
    'inside-end',
    'outside',
    'center',
  ];
  const fits = (spot: Spot) => {
    if (spot.inside) return isWithin(spot.box, shape, margin);
    const plot = options.plot;
    return (
      !plot ||
      (spot.box.y >= plot.y - 16 &&
        spot.box.x >= plot.x &&
        spot.box.x + spot.box.width <= plot.x + plot.width + 40)
    );
  };
  const found = candidates.map((p) => at(p, content)).find(fits);
  if (found) return { chosen: found, visible: true };
  return { chosen: at(candidates[0]!, content), visible: false };
}

/** Applies auto placement and the overflow strategy to one label. */
function computePlace(
  shape: BarShape,
  content: string[],
  options: LabelOptions,
): PlacedLabel {
  const margin = options.fitMargin ?? 2;
  const at = (position: Position, lines: string[]) => {
    const own = { ...options, position, negativePosition: position };
    const spot = computeSpot(shape, own);
    return { ...spot, position, lines, box: computeOf(spot, lines, options) };
  };
  const wanted =
    (shape.value < 0 ? options.negativePosition : undefined) ??
    options.position ??
    options.fallback;
  let { chosen, visible } = resolveSpot(shape, content, options, at, wanted);
  if (visible && chosen.inside && !isWithin(chosen.box, shape, margin)) {
    const mode = options.overflow ?? 'none';
    if (mode === 'hide') visible = false;
    else if (mode === 'outside') chosen = at('outside', content);
    else if (mode === 'truncate') {
      const chars = Math.floor(
        (shape.width - margin * 2 - 4) / (measureOf(options) * 0.6),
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

/** Moves a label back inside the plot area. */
function computeLabel(
  label: PlacedLabel,
  plot: NonNullable<LabelOptions['plot']>,
): void {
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

/** Hides or shifts labels that overlap one another. */
function resolveCollisions(placed: PlacedLabel[]): PlacedLabel[] {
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
      !kept.some((other) => isOverlapping(box, other, pad));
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
/** Positions every label, then clamps and resolves collisions. */
export function computeLabels(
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
    const label = computePlace(shape, content, options);
    const plot = options.plot;
    if (options.keepInPlot && plot) computeLabel(label, plot);
    placed.push(label);
  }
  return resolveCollisions(placed);
}
