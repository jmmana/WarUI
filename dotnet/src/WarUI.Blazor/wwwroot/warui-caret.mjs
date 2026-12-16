import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/button/features/caret.js
var r = e`
  @layer war.components {
    [part='caret'] {
      flex: none;
      pointer-events: none;
      inline-size: 0.75em;
      block-size: 0.75em;
      transition: transform 150ms;
    }
    [part='base'][aria-expanded='true'] [part='caret'] {
      transform: rotate(180deg);
    }
    @media (prefers-reduced-motion: reduce) {
      [part='caret'] {
        transition: none;
      }
    }
  }
`;
function i(e) {
	return e.caret ? t`<slot name="caret"
    ><svg
      part="caret"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 9 6 6 6-6" /></svg
  ></slot>` : n;
}
export { i as render, r as styles };
