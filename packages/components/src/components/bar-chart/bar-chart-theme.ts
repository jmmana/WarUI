/** Theme and palette registry of `war-bar-chart`, and its headless model. */
import { computeLayout, readPath } from './bar-chart-layout.js';

export interface WarBarChartTheme {
  name: string;
  /** `light`, `dark`, `high-contrast` or another registered theme. */
  extends?: string;
  /** CSS custom properties, with their leading `--`. */
  tokens: Record<string, string>;
}

export interface WarBarChartPalette {
  light: string[];
  /** Used in dark themes; the light list when absent. */
  dark?: string[];
  colorblindSafe?: boolean;
}

export const barChartThemes = new Map<string, WarBarChartTheme>();
export const barChartPalettes = new Map<string, WarBarChartPalette>();

export function defineTheme(theme: WarBarChartTheme): WarBarChartTheme {
  for (const token of Object.keys(theme.tokens))
    if (!token.startsWith('--'))
      throw new Error(`Theme token "${token}" must start with --`);
  return theme;
}

export function registerTheme(theme: WarBarChartTheme): void {
  barChartThemes.set(theme.name, defineTheme(theme));
}

/** Tokens of a registered theme, including those it extends, and its base. */
export function getThemeTokens(name: string): {
  base: string;
  tokens: Record<string, string>;
} {
  const chain: WarBarChartTheme[] = [];
  let next: string | undefined = name;
  while (next && barChartThemes.has(next)) {
    const theme: WarBarChartTheme = barChartThemes.get(next)!;
    if (chain.includes(theme)) break;
    chain.unshift(theme);
    next = theme.extends;
  }
  return {
    base: next ?? 'light',
    tokens: Object.assign({}, ...chain.map((t) => t.tokens)) as Record<
      string,
      string
    >,
  };
}

export function registerPalette(
  name: string,
  palette: WarBarChartPalette | string[],
): void {
  const entry = Array.isArray(palette) ? { light: palette } : palette;
  if (!entry.light.length) throw new Error('A palette needs a color');
  barChartPalettes.set(name, entry);
}

export interface WarBarChartModelBar {
  category: string;
  series: string;
  value: number;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
}

/** Creates the bar rectangles of the model from a computed layout. */
function createModelBars(
  layout: ReturnType<typeof computeLayout>,
  options: {
    data: readonly unknown[];
    categoryKey: string;
    series: { key: string; label?: string; color?: string }[];
  },
): WarBarChartModelBar[] {
  const { data, series } = options;
  const name = (i: number) =>
    `${(readPath(data[i], options.categoryKey) ?? '') as string}`;
  return layout.shapes.map((shape) => ({
    category: name(shape.category),
    series: series[shape.series]!.label ?? series[shape.series]!.key,
    value: shape.value,
    x: shape.x,
    y: shape.y,
    width: shape.width,
    height: shape.height,
    fill:
      series[shape.series]!.color ??
      `var(--war-bar-chart-color-${(shape.series % 6) + 1}, var(--war-color-primary))`,
  }));
}

/** Geometry of a bar chart without a renderer, for drawing your own. */
export function createBarChartModel(options: {
  data: readonly unknown[];
  categoryKey: string;
  series: { key: string; label?: string; color?: string }[];
  width: number;
  height: number;
  stacked?: boolean;
  horizontal?: boolean;
}) {
  const { data, series, width, height, horizontal = false } = options;
  const layout = computeLayout({
    data,
    keys: series.map((s) => s.key),
    stacks: series.map(() => (options.stacked ? '' : undefined)),
    horizontal,
    width,
    height,
    ratio: 0.8,
    tickCount: 5,
    labelLength: (ticks) => Math.max(0, ...ticks.map((t) => String(t).length)),
  });
  const bars = createModelBars(layout, options);
  return {
    bars,
    ticks: layout.ticks.map((value) => ({
      value,
      position: layout.scale(value),
    })),
    plot: layout.plot,
    getRootProps: () => ({
      width,
      height,
      role: 'group',
      'aria-label': `Bar chart, ${data.length} categories`,
    }),
    getBarProps: (index: number) => {
      const bar = bars[index]!;
      return {
        x: bar.x,
        y: bar.y,
        width: bar.width,
        height: bar.height,
        fill: bar.fill,
        tabindex: index ? -1 : 0,
        'aria-label': `${bar.category}, ${bar.series}: ${bar.value}`,
      };
    },
  };
}
