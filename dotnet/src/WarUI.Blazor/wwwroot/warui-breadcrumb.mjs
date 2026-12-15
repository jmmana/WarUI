import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/pivot-grid/features/breadcrumb.js
function r(e, r) {
	return e.breadcrumb?.visible ? t`<nav class="breadcrumb" aria-label="Drill path">
    <button type="button" data-crumb="0" @click=${() => e.clearFocus()}>
      All</button
    >${r.map((n, i) => t` <span aria-hidden="true">/</span>
          <button
            type="button"
            data-crumb=${i + 1}
            @click=${() => e.focusMember(r.slice(0, i + 1))}
          >
            ${n}
          </button>`)}
  </nav>` : n;
}
var i = e`
  .breadcrumb {
    padding: 0.25rem 0.5rem;
  }
`;
export { r as render, i as styles };
