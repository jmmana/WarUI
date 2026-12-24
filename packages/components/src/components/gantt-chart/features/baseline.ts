/** The planned dates of a task (loaded when `show-baseline` is set). */
import { css, html, nothing } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getDates } from '../gantt-cells.js';
import type { GanttFormat } from '../gantt-format.js';
import { computePlace, type GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export const styles = css`
  .baseline {
    --base: var(
      --war-gantt-baseline-color,
      color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
    );
    position: absolute;
    box-sizing: border-box;
    border-radius: 2px;
    pointer-events: none;
  }
  .baseline.line {
    background: var(--base);
  }
  .baseline.bar-like {
    background: color-mix(in srgb, var(--base) 45%, transparent);
  }
  .baseline.outline {
    border: 1px dashed var(--base);
  }
  .baseline.below {
    inset-block-start: calc(var(--row) / 2 + 5px);
    block-size: 7px;
  }
  .baseline.below.line {
    block-size: 3px;
    inset-block-start: calc(var(--row) / 2 + 7px);
  }
  .baseline.above {
    inset-block-start: calc(var(--row) / 2 - 17px);
    block-size: 7px;
  }
  .baseline.above.line {
    block-size: 3px;
    inset-block-start: calc(var(--row) / 2 - 13px);
  }
  .baseline.behind {
    inset-block-start: calc(var(--row) / 2 - 13px);
    block-size: 26px;
  }
  .baseline.behind.line {
    background: none;
    border-block: 2px solid var(--base);
  }
  .bar.under-baseline {
    inset-block-start: calc(var(--row) / 2 - 11px);
    block-size: 14px;
  }
  /* A planned milestone, or a plan with no length: a hollow diamond. */
  .baseline.point,
  .baseline.point.below,
  .baseline.point.above,
  .baseline.point.behind {
    inline-size: 10px;
    block-size: 10px;
    margin-inline-start: -5px;
    rotate: 45deg;
    background: var(--war-color-surface);
    border: 2px solid var(--base);
  }
  .baseline.point.below {
    inset-block-start: calc(var(--row) / 2 + 4px);
  }
  .baseline.point.above {
    inset-block-start: calc(var(--row) / 2 - 16px);
  }
  .baseline.point.behind {
    inline-size: 20px;
    block-size: 20px;
    margin-inline-start: -10px;
    inset-block-start: calc(var(--row) / 2 - 10px);
  }
  @media (forced-colors: active) {
    .baseline {
      forced-color-adjust: none;
    }
    .baseline.line,
    .baseline.bar-like {
      --base: CanvasText;
    }
    .baseline.outline,
    .baseline.point {
      --base: CanvasText;
    }
  }
`;

/** The baseline of one task, on the same time scale as its bar. */
export function render(host: WarGanttChart, view: GanttView, node: GanttNode) {
  const { baseline } = node;
  if (!baseline) return nothing;
  const isPoint = node.type === 'milestone' || baseline.end <= baseline.start;
  const { x, width } = computePlace(view, baseline.start, baseline.end);
  const style = host.baselineStyle === 'bar' ? 'bar-like' : host.baselineStyle;
  return html`<div
    class="baseline ${style} ${host.baselinePosition}${isPoint ? ' point' : ''}"
    part="baseline"
    aria-hidden="true"
    style="inset-inline-start:${x}px;${
      isPoint ? '' : `width:${Math.max(4, width)}px`
    }"
  ></div>`;
}

/** The planned dates of a task and how far its finish is from them, in words. */
export function formatNote(node: GanttNode, fmt: GanttFormat): string {
  const { start, end } = node.baseline!;
  const planned = Math.max(start, end - 1);
  const words = fmt.text('Baseline', {
    start: fmt.date(start),
    end: fmt.date(planned),
  });
  const days = getDates(node)[1] - planned;
  if (!node.dated) return words;
  if (!days) return `${words}, ${fmt.text('OnBaseline')}`;
  const count = Math.abs(days);
  return `${words}, ${fmt.text(days > 0 ? 'Later' : 'Earlier', { count })}`;
}
