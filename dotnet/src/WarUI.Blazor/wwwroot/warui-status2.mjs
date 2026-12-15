import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/drawer/features/status.js
var r = (e) => e, i = e`
  .loading {
    position: absolute;
    inset: 3.5rem 0 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-2, 0.5rem);
    background: var(--war-drawer-background, var(--war-color-surface));
  }
  .spinner {
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid currentColor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
`;
function a(e) {
	if (!e.testId) return;
	let t = e.constructor.testIdAttribute;
	for (let n of e.renderRoot.querySelectorAll("[part]")) n.setAttribute(t, `${e.testId}-${n.getAttribute("part")}`);
}
function o(e, i) {
	let a = r(e);
	return i === "loading" ? e.loading ? t`<div part="loading" class="loading" role="status">
          <span class="spinner" aria-hidden="true"></span>
          ${a.i18n.message("drawerLoading")}
        </div>` : n : e.announce ? t`<span class="live" role="status">${a.announcement}</span>` : n;
}
export { o as render, i as styles, a as syncTestIds };
