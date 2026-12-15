/** PIVO-A07-F20: member focus breadcrumb. */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';

export function render(
  host: WarPivotGrid,
  path: readonly string[],
): TemplateResult | typeof nothing {
  if (!host.breadcrumb?.visible) return nothing;
  return html`<nav class="breadcrumb" aria-label="Drill path">
    <button type="button" data-crumb="0" @click=${() => host.clearFocus()}>
      All</button
    >${path.map(
      (k, i) =>
        html` <span aria-hidden="true">/</span>
          <button
            type="button"
            data-crumb=${i + 1}
            @click=${() => host.focusMember(path.slice(0, i + 1))}
          >
            ${k}
          </button>`,
    )}
  </nav>`;
}

export const styles = css`
  .breadcrumb {
    padding: 0.25rem 0.5rem;
  }
`;
