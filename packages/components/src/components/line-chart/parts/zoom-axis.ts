/** The category axis of a zoomed chart: only what is in the window. */
import { nothing, svg } from 'lit';
import type { TimeScale } from '../line-chart-core-types.js';
import type { LineScene } from '../line-chart-scene.js';

/** Labels and grid positions of the categories `first` to `last`. */
export function createCategoryScale(
  xAt: (index: number) => number,
  first: number,
  last: number,
): TimeScale {
  const shown = Array.from(
    { length: Math.max(0, last - first + 1) },
    (_, i) => first + i,
  );
  return {
    xAt,
    grid: shown.map(xAt),
    render: (scene: LineScene) => {
      const { chart, rot, xLen, xTexts, left, top, pw, ph, gaps } = scene;
      const slot = Math.abs(xAt(1) - xAt(0)) || pw;
      const skip = rot ? 1 : Math.max(1, Math.ceil((xLen * 6.4 + 8) / slot));
      const base = top + ph;
      const under = base + gaps.x + 10;
      const anchor = rot < 0 ? 'end' : 'start';
      return svg`<g class="axis axis-x" part="axis" aria-hidden="true">
  ${chart.xAxis?.line === false ? nothing : svg`<line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>`}
  ${shown
    .filter((i) => i % skip === 0)
    .map((i) =>
      rot
        ? svg`<text x=${xAt(i)} y=${under} dy="0.35em" text-anchor=${anchor} transform=${`rotate(${rot} ${xAt(i)} ${under})`} data-rotation=${rot}>${xTexts[i]}</text>`
        : svg`<text x=${xAt(i)} y=${under + 6} text-anchor="middle">${xTexts[i]}</text>`,
    )}</g>`;
    },
  };
}
