/** Summary, pager and controls of `war-bar-chart` large data. */
import { html, nothing } from 'lit';
import type { PerfController } from './bar-chart-perf.js';

/** Describes the bars for screen readers. */
export function formatSummary(c: PerfController, values: number[]): string {
  const { describe, tablePageSize } = c.pipeline;
  if (!describe && !tablePageSize) return '';
  const stats = {
    count: values.length,
    min: values.reduce((a, b) => Math.min(a, b), Infinity),
    max: values.reduce((a, b) => Math.max(a, b), -Infinity),
    trend:
      (values.at(-1) ?? 0) > (values[0] ?? 0)
        ? 'rising'
        : (values.at(-1) ?? 0) < (values[0] ?? 0)
          ? 'falling'
          : 'flat',
  };
  return (
    describe?.(stats) ??
    `${stats.count} bars from ${stats.min} to ${stats.max}, ${stats.trend}.`
  );
}

/** Renders the table page controls. */
export function renderPager(c: PerfController, count: number) {
  const size = c.pipeline.tablePageSize;
  if (!size) return nothing;
  const pages = Math.ceil(count / size);
  const go = (page: number) => () => {
    c.page = page;
    c.host.requestUpdate();
  };
  return html`<div class="table-pager">
    <button type="button" ?disabled=${!c.page} @click=${go(c.page - 1)}>
      Previous
    </button>
    <span>Page ${c.page + 1} of ${pages}</span>
    <button
      type="button"
      ?disabled=${c.page >= pages - 1}
      @click=${go(c.page + 1)}
    >
      Next
    </button>
  </div>`;
}

/** Renders the overlay and the virtual scroll slider. */
export function renderControls(c: PerfController) {
  const virtual = c.pipeline.virtualization;
  return html`${
    c.perf.showPerfOverlay
      ? html`<output class="perf-overlay"></output>`
      : nothing
  }
  ${
    virtual?.enabled
      ? html`<input
          type="range"
          class="virtual-scroll"
          aria-label="Scroll categories"
          min="0"
          max=${Math.max(0, c.total - 1)}
          .value=${String(c.offset)}
          @input=${(e: Event) =>
            c.scrollTo(Number((e.target as HTMLInputElement).value))}
        />`
      : nothing
  }`;
}
