/** PIVO-A06-F20: accessible conditional formatting legend. */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';

export function render(
  host: WarPivotGrid,
  open: boolean,
): TemplateResult | typeof nothing {
  const a = host.conditionalA11y;
  if (!open && !(a?.enabled && a.legend)) return nothing;
  const rules = host.conditionalRules.filter(
    (r) => r.enabled !== false && r.description,
  );
  return html`<section
    class="rule-legend"
    role="region"
    aria-labelledby="legend-title"
    tabindex="-1"
  >
    <h3 id="legend-title">Conditional formatting legend</h3>
    <ul>
      ${rules.map(
        (r, i) =>
          html`<li data-rule=${r.id ?? ''}>
            <span
              class="legend-swatch cf-pattern-${i % 4}"
              aria-hidden="true"
            ></span
            >${r.description}
          </li>`,
      )}
    </ul>
    <button
      type="button"
      data-action="close-legend"
      @click=${() => host.hideRuleLegend()}
    >
      Close
    </button>
  </section>`;
}

export const styles = css`
  .rule-legend {
    margin-block-start: 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--_border);
  }
  .legend-swatch {
    display: inline-block;
    inline-size: 1rem;
    block-size: 1rem;
    margin-inline-end: 0.5rem;
    border: 1px solid var(--_text);
  }
`;
