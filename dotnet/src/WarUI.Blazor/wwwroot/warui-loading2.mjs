import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/toggle-button/features/loading.js
var r = e`
  [part='spinner'] {
    flex: none;
    inline-size: 1em;
    block-size: 1em;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-tb-spin 0.8s linear infinite;
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
  @keyframes war-tb-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    [part='spinner'] {
      animation: none;
    }
  }
`;
function i(e) {
	return e.loading ? t`<span part="spinner" aria-hidden="true"></span>` : n;
}
export { i as render, r as styles };
