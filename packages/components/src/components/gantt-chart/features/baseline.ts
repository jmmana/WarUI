/** The planned dates under a bar (loaded when `show-baseline` is set). */
import { css, html, nothing } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { computePlace, type GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export const styles = css`
  .baseline {
    position: absolute;
    inset-block-start: calc(var(--row) / 2 + 11px);
    block-size: 4px;
    border-radius: 2px;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 40%,
      transparent
    );
  }
`;

/** The baseline of one task. */
export function render(_host: WarGanttChart, view: GanttView, node: GanttNode) {
  const { baseline } = node;
  if (!baseline) return nothing;
  const { x, width } = computePlace(view, baseline.start, baseline.end);
  return html`<div
    class="baseline"
    part="baseline"
    style="inset-inline-start:${x}px;width:${Math.max(4, width)}px"
  ></div>`;
}
