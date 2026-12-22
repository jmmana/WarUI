import { extent, shapePath, type WarSparklineShape } from './sparkline-core.js';
import type { WarSparklineThreshold, Shape, Series, Scene } from './sparkline-types.js';
import type { SparklineHost } from './sparkline-host.js';
import type * as Shapes from './features/shapes.js';
import { hasFeatureFailed } from '../../base/feature-failure.js';

/** Computes mirrored for WarSparkline. */
export function mirrored(host: SparklineHost): boolean {
  return host.mirrorSeries && host.direction === 'rtl';
}

/** Executes draw for WarSparkline. */
export function draw(host: SparklineHost): void {
  const start = performance.now();
  const shapes: Shape[] = [];
  const positions: Scene['positions'] = [];
  const width = host.boxWidth;
  const height = host.boxHeight;
  const main = host.model[0];
  host.scene = { shapes, positions };
  if (!main || !host.visible || host.problem()) {
    host.metrics.geometry = performance.now() - start;
    return;
  }
  if (host.type === 'pie') host.drawPie(shapes, positions);
  else if (host.type === 'bullet') host.drawBullet(shapes, positions);
  else host.drawCartesian(shapes, positions, width, height);
  host.metrics.geometry = performance.now() - start;
}

/** Draws the values as a line when the chunk of the chosen shape failed to load. */
function renderLineFallback(host: SparklineHost, shapes: Shape[], positions: Scene['positions']): void {
  host.drawCartesian(shapes, positions, host.boxWidth, host.boxHeight);
}

/** Executes drawPie for WarSparkline: draws nothing until the shapes feature loads. */
export function renderPie(host: SparklineHost, shapes: Shape[], positions: Scene['positions']): void {
  if (hasFeatureFailed(host, 'shapes')) renderLineFallback(host, shapes, positions);
  else host.feature<typeof Shapes>('shapes')?.renderPie(host, shapes, positions);
}

/** Executes drawBullet for WarSparkline: draws nothing until the shapes feature loads. */
export function renderBullet(host: SparklineHost, shapes: Shape[], positions: Scene['positions']): void {
  if (hasFeatureFailed(host, 'shapes')) renderLineFallback(host, shapes, positions);
  else host.feature<typeof Shapes>('shapes')?.renderBullet(host, shapes, positions);
}

/** Executes thresholdList for WarSparkline. */
export function thresholdList(host: SparklineHost): WarSparklineThreshold[] {
  const list = (host.thresholds ?? []).map((item) =>
    typeof item === 'number' ? { value: item } : item,
  );
  if (host.threshold !== undefined && host.type !== 'winLoss')
    list.unshift({ value: host.threshold });
  return list;
}

/** Executes trendDirection for WarSparkline. */
export function trendDirection(host: SparklineHost, delta: number): 'up' | 'down' | 'flat' {
  if (Math.abs(delta) <= host.trendThreshold) return 'flat';
  return delta > 0 ? 'up' : 'down';
}

/** Executes trendColor for WarSparkline. */
export function trendColor(host: SparklineHost, delta: number): string {
  const direction = host.trendDirection(delta);
  if (direction === 'flat')
    return 'var(--war-sparkline-trend-flat, var(--war-color-secondary))';
  const good = (direction === 'up') !== host.invertTrend;
  return good
    ? `var(--war-sparkline-trend-${direction}, var(--war-color-success))`
    : `var(--war-sparkline-trend-${direction}, var(--war-color-danger))`;
}

type MarkerMap = Map<number, { x: number; y: number }>;
type MarkerRule = NonNullable<SparklineHost['rules']>[number];

/** Pushes one marker shape for point `i` when that point was drawn. */
function renderMarker(
  host: SparklineHost,
  shapes: Shape[],
  map: MarkerMap,
  i: number,
  kind: string,
  color: string,
  shape: WarSparklineShape = host.markerShape,
  size = 2.5,
): void {
  const at = map.get(i);
  if (at)
    shapes.push({
      part: `marker ${kind}`,
      d: shapePath(shape, at.x, at.y, size),
      fill: color,
      index: i,
    });
}

/** Draws the first, last, minimum and maximum spot markers. */
function renderSpotMarkers(
  host: SparklineHost,
  shapes: Shape[],
  map: MarkerMap,
  values: (number | null)[],
): void {
  const defined = [...map.keys()];
  const [low, high] = extent(values);
  const extremes = (value: number) => {
    const found = defined.filter((i) => values[i] === value);
    return host.allTies ? found : found.slice(0, 1);
  };
  const add = (i: number, kind: string, color: string, shape?: WarSparklineShape) =>
    renderMarker(host, shapes, map, i, kind, color, shape);
  const spot = host.spotColors ?? {};
  const spots = host.highlightSpots;
  if (host.showStart || spots)
    add(defined[0]!, 'start', spot.first ?? 'var(--war-color-secondary)');
  if (host.showEnd || spots)
    add(
      defined.at(-1)!,
      'end',
      spot.last ?? 'var(--war-color-primary)',
      host.endMarker ?? host.markerShape,
    );
  if (host.showMin || spots)
    for (const i of extremes(low))
      add(i, 'min', spot.min ?? 'var(--war-color-danger)');
  if (host.showMax || spots)
    for (const i of extremes(high))
      add(i, 'max', spot.max ?? 'var(--war-color-success)');
}

/** Draws the user markers that match an index, a value or a predicate. */
function renderCustomMarkers(
  host: SparklineHost,
  shapes: Shape[],
  map: MarkerMap,
  main: Series,
  values: (number | null)[],
): void {
  for (const marker of host.markers ?? [])
    for (const i of map.keys()) {
      const match =
        marker.index === i ||
        (marker.value !== undefined && values[i] === marker.value) ||
        marker.when?.(main.points[i]!);
      if (match)
        renderMarker(
          host,
          shapes,
          map,
          i,
          'custom',
          marker.color ?? 'var(--war-color-warning)',
          marker.shape ?? 'diamond',
          marker.size ?? 3,
        );
    }
}

/** Tells whether a rule matches point `i` of value `v`. */
function isRuleMatch(
  rule: MarkerRule,
  i: number,
  v: number,
  bounds: { first: number; last: number; low: number; high: number },
): boolean {
  const position =
    rule.position === 'first'
      ? i === bounds.first
      : rule.position === 'last'
        ? i === bounds.last
        : rule.position === 'min'
          ? v === bounds.low
          : rule.position === 'max'
            ? v === bounds.high
            : true;
  return !(
    !position ||
    (rule.above !== undefined && !(v > rule.above)) ||
    (rule.below !== undefined && !(v < rule.below)) ||
    (rule.equals !== undefined && v !== rule.equals) ||
    (rule.index !== undefined && i !== rule.index)
  );
}

/** Applies the colour rules: recolours the matching bar or adds a rule marker. */
function applyMarkerRules(
  host: SparklineHost,
  shapes: Shape[],
  map: MarkerMap,
  values: (number | null)[],
): void {
  const defined = [...map.keys()];
  const [low, high] = extent(values);
  const bounds = { first: defined[0]!, last: defined.at(-1)!, low, high };
  const stopped = new Set<number>();
  for (const rule of host.rules ?? [])
    for (const i of defined) {
      if (stopped.has(i) || !isRuleMatch(rule, i, values[i]!, bounds)) continue;
      const color = rule.color ?? 'var(--war-color-warning)';
      const own = shapes.find((s) => s.part === 'bar' && s.index === i);
      if (own) own.fill = color;
      else renderMarker(host, shapes, map, i, 'rule', color, rule.shape, rule.size);
      if (rule.stop) stopped.add(i);
    }
}

/** Executes drawMarkers for WarSparkline. */
export function renderMarkers(host: SparklineHost, shapes: Shape[], map: MarkerMap, main: Series, values: (number | null)[],): void {
  if (!map.size) return;
  renderSpotMarkers(host, shapes, map, values);
  renderCustomMarkers(host, shapes, map, main, values);
  applyMarkerRules(host, shapes, map, values);
}

export { renderMarkers as drawMarkers };

export { renderPie as drawPie, renderBullet as drawBullet };
