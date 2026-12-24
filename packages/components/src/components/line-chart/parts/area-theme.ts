/** `theme.area`: under every option, over every token but the 2.0.0 one. */
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineArea } from '../features/line-chart-area.js';
import type { WarLineChartTheme } from '../line-chart-fill-types.js';

/** The theme of the fills; a string `theme` has none. */
export function getAreaTheme(chart: object, s: ResolvedSeries) {
  const area = (chart as { theme?: WarLineChartTheme }).theme?.area;
  const colors = s.explicitColor ? undefined : area?.colors;
  return {
    color: colors?.[s.slot % colors.length],
    opacity: area?.opacity,
  };
}

/** The fill options with the theme where they say nothing. */
export function getThemedArea(
  chart: object,
  s: ResolvedSeries,
  a: LineArea,
): LineArea {
  const theme = getAreaTheme(chart, s);
  return {
    ...a,
    color: a.color ?? theme.color,
    opacity: a.opacity ?? theme.opacity,
  };
}
