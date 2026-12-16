import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { i as r } from "./warui-features.mjs";
import { t as i } from "./warui-get-explicit-name.mjs";
// packages/components/dist/components/button/features/dot.js
var a = e`
  @layer war.components {
    [part='dot'] {
      flex: none;
      pointer-events: none;
      inline-size: var(--war-button-dot-size, 0.5rem);
      block-size: var(--war-button-dot-size, 0.5rem);
      border-radius: 50%;
      background: var(--war-color-primary);
    }
    [part='dot'][data-placement='corner'] {
      position: absolute;
      inset-block-start: -0.5em;
      inset-inline-end: -0.5em;
      z-index: 1;
    }
    [part='dot'][data-status='success'] {
      background: var(--war-color-success);
    }
    [part='dot'][data-status='warning'] {
      background: var(--war-color-warning);
    }
    [part='dot'][data-status='danger'] {
      background: var(--war-color-danger);
    }
    @media (forced-colors: active) {
      [part='dot'] {
        outline: 2px solid CanvasText;
      }
    }
  }
`;
function o(e) {
	return e.dot ? t`<span
      part="dot"
      aria-hidden="true"
      data-status=${e.dot}
      data-placement=${e.iconOnly ? "corner" : "inline"}
    ></span
    >${e.dotLabel && !i(e) ? t`<span class="sr-only">${e.dotLabel}</span>` : n}` : n;
}
function s(e) {
	return r(e, "label"), {};
}
export { s as createController, o as render, a as styles };
