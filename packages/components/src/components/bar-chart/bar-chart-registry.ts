/** Shapes, formatters and plugins registered for every `war-bar-chart`. */
export interface WarBarChartShapeContext {
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  horizontal: boolean;
  category: string;
  series: number;
}

/** Returns SVG path data for one bar. */
export type WarBarChartShape = (bar: WarBarChartShapeContext) => string;

const rect: WarBarChartShape = ({ x, y, width, height }) =>
  `M${x},${y}h${width}v${height}h${-width}Z`;

/** Cuts the two corners at the value end. */
const chamfer: WarBarChartShape = ({
  x,
  y,
  width,
  height,
  value,
  horizontal,
}) => {
  const cut = Math.min(8, width / 2, height / 2);
  if (horizontal)
    return value < 0
      ? `M${x + cut},${y}H${x + width}V${y + height}H${x + cut}L${x},${y + height - cut}V${y + cut}Z`
      : `M${x},${y}H${x + width - cut}L${x + width},${y + cut}V${y + height - cut}L${x + width - cut},${y + height}H${x}Z`;
  return value < 0
    ? `M${x},${y}H${x + width}V${y + height - cut}L${x + width - cut},${y + height}H${x + cut}L${x},${y + height - cut}Z`
    : `M${x},${y + cut}L${x + cut},${y}H${x + width - cut}L${x + width},${y + cut}V${y + height}H${x}Z`;
};

const triangle: WarBarChartShape = ({ x, y, width, height, horizontal }) =>
  horizontal
    ? `M${x},${y}L${x + width},${y + height / 2}L${x},${y + height}Z`
    : `M${x},${y + height}L${x + width / 2},${y}L${x + width},${y + height}Z`;

export const barShapes = new Map<string, WarBarChartShape>([
  ['rect', rect],
  ['chamfer', chamfer],
  ['triangle', triangle],
]);

export function registerBarShape(name: string, shape: WarBarChartShape): void {
  barShapes.set(name, shape);
}

const pathData = /^\s*[Mm][\d\s,.eE+\-MmLlHhVvCcSsQqTtAaZz]*$/;

/** Path of a registered shape, or `rect` with a warning when it is invalid. */
export function shapePath(
  shape: string | WarBarChartShape,
  bar: WarBarChartShapeContext,
): string {
  const draw = typeof shape === 'string' ? barShapes.get(shape) : shape;
  let path: string | undefined;
  try {
    path = draw?.(bar);
  } catch {
    path = undefined;
  }
  if (path !== undefined && pathData.test(path)) return path;
  console.warn(`war-bar-chart: invalid bar shape, using rect`);
  return rect(bar);
}

export const barFormatters = new Map<
  string,
  (value: number, context: { locale: string }) => string
>();

export function registerBarFormatter(
  name: string,
  format: (value: number, context: { locale: string }) => string,
): void {
  barFormatters.set(name, format);
}

export interface WarBarChartPluginContext {
  chart: HTMLElement;
  /** Options given under this plugin's id, over its defaults. */
  options: Record<string, unknown>;
  plot: { x: number; y: number; width: number; height: number };
  bars: { category: string; series: string; value: number }[];
  scale: (value: number) => number;
  announce: (text: string) => void;
  addDescription: (text: string) => void;
}

export interface WarBarChartPlugin {
  id: string;
  version?: string;
  /** Lower runs first. */
  priority?: number;
  dependencies?: string[];
  defaults?: Record<string, unknown>;
  install?: (context: WarBarChartPluginContext) => void;
  beforeDraw?: (context: WarBarChartPluginContext) => boolean | void;
  /** SVG elements to add over the bars. */
  draw?: (context: WarBarChartPluginContext) => SVGElement[] | void;
  afterDraw?: (context: WarBarChartPluginContext) => void;
  destroy?: (context: WarBarChartPluginContext) => void;
}

export const barPlugins = new Map<string, WarBarChartPlugin>();

export function registerBarPlugin(plugin: WarBarChartPlugin): void {
  barPlugins.set(plugin.id, plugin);
}

export function unregisterBarPlugin(id: string): void {
  barPlugins.delete(id);
}
