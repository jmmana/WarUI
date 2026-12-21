/** Grid lines of the `war-bar-chart` annotation layer. */
import { nothing, svg } from 'lit';

import { computeAcross, getLineStyle } from './bar-chart-annotations-style.js';

import type { WarBarChartGridLines } from './bar-chart-annotation-types.js';
import type { Geometry } from './bar-chart-annotations.js';

/** Positions of the minor lines, dropped when closer than `minSpacing`. */
export function computeValues(
  ticks: number[],
  count: number,
  scale: (v: number) => number,
  minSpacing = 4,
): number[] {
  return ticks.slice(1).flatMap((tick, i) => {
    const from = ticks[i]!;
    const step = (tick - from) / count;
    if (Math.abs(scale(from + step) - scale(from)) < minSpacing) return [];
    return Array.from({ length: count - 1 }, (_, m) => from + step * (m + 1));
  });
}

/** Computes the pixel positions of the category grid lines. */
function computeCategoryMarks(
  g: Geometry,
  category: WarBarChartGridLines['category'],
): number[] {
  if (!category?.visible) return [];
  const count = g.categories.length;
  return Array.from(
    { length: category.position === 'center' ? count : count + 1 },
    (_, i) =>
      g.bandStart(0) + g.band * (category.position === 'center' ? i + 0.5 : i),
  );
}

/** Renders the alternating category stripes. */
function renderStripes(
  g: Geometry,
  stripes: NonNullable<WarBarChartGridLines['category']>['stripes'],
) {
  const { plot, horizontal } = g;
  if (!stripes) return nothing;
  return g.categories.map((_, i) =>
    i % 2
      ? nothing
      : svg`<rect class="stripe"
          style=${typeof stripes === 'object' && stripes.fill ? `fill:${stripes.fill}` : ''}
          x=${horizontal ? plot.x : g.bandStart(i)} y=${horizontal ? g.bandStart(i) : plot.y}
          width=${horizontal ? plot.width : g.band} height=${horizontal ? g.band : plot.height}></rect>`,
  );
}

/** Renders the minor and major value grid lines. */
function renderValueGrid(g: Geometry, options: WarBarChartGridLines) {
  const major = options.value?.major;
  const minor = options.value?.minor;
  return svg`${
    minor?.visible
      ? computeValues(g.ticks, minor.count ?? 5, g.scale, minor.minSpacing).map(
          (v) =>
            computeAcross(
              g,
              g.scale(v),
              'grid-line minor-grid',
              getLineStyle(minor),
            ),
        )
      : nothing
  }
    ${
      major?.visible
        ? g.ticks.map((v) =>
            computeAcross(
              g,
              g.scale(v),
              'grid-line major-grid',
              getLineStyle(major),
            ),
          )
        : nothing
    }`;
}

/** Renders the grid layer: stripes, value lines, category lines and the zero line. */
export function renderGrid(g: Geometry, options: WarBarChartGridLines) {
  const { plot, horizontal } = g;
  const category = options.category;
  const marks = computeCategoryMarks(g, category);
  return svg`<g class="grid-layer" aria-hidden="true">
    ${renderStripes(g, category?.stripes)}
    ${renderValueGrid(g, options)}
    ${marks.map(
      (
        at,
      ) => svg`<line class="grid-line category-grid" style=${getLineStyle(category)}
        x1=${horizontal ? plot.x : at} x2=${horizontal ? plot.x + plot.width : at}
        y1=${horizontal ? at : plot.y} y2=${horizontal ? at : plot.y + plot.height}></line>`,
    )}
    ${
      options.zeroLine?.visible && g.low <= 0 && g.high >= 0
        ? computeAcross(
            g,
            g.scale(0),
            'axis zero-line',
            getLineStyle(options.zeroLine),
          )
        : nothing
    }
  </g>`;
}
