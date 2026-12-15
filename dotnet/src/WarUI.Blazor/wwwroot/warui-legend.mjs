import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/features/legend.js
function r(e, r) {
	let i = e.conditionalA11y;
	if (!r && !(i?.enabled && i.legend)) return n;
	let a = e.conditionalRules.filter((e) => e.enabled !== !1 && e.description);
	return t`<section
    class="rule-legend"
    role="region"
    aria-labelledby="legend-title"
    tabindex="-1"
  >
    <h3 id="legend-title">Conditional formatting legend</h3>
    <ul>
      ${a.map((e, n) => t`<li data-rule=${e.id ?? ""}>
            <span
              class="legend-swatch cf-pattern-${n % 4}"
              aria-hidden="true"
            ></span
            >${e.description}
          </li>`)}
    </ul>
    <button
      type="button"
      data-action="close-legend"
      @click=${() => e.hideRuleLegend()}
    >
      Close
    </button>
  </section>`;
}
var i = e`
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
export { r as render, i as styles };
