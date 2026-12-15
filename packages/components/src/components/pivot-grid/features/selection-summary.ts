/** PIVO-A07-F07: selected cell summary. */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';
import { summarize } from '../pivot-interact.js';

export function render(host: WarPivotGrid): TemplateResult | typeof nothing {
  const o = host.selection;
  if (!o?.showSummary) return nothing;
  const vals: unknown[] = [];
  host.forEachSelectedCell((c) => {
    if (c.kind === 'value' || o.summaryIncludesTotals) vals.push(c.raw);
  });
  const sum = summarize(vals, o.summaryAggregates ?? ['count', 'sum', 'avg']);
  return html`<div class="selection-summary" role="status" aria-live="polite">
    ${Object.entries(sum).map(([k, v]) => html`<span data-agg=${k}>${k}: ${new Intl.NumberFormat(host.locale, { maximumFractionDigits: 2 }).format(v)}</span>`)}
  </div>`;
}

export const styles = css`
  .selection-summary {
    display: flex;
    gap: 1rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--_border);
  }
`;
