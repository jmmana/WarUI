import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/bottom-sheet/features/layout.js
var t = (e) => e, n = e`
  :host([theme='light']) {
    color-scheme: light;
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    color-scheme: dark;
  }
  :host([theme='light']),
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: Canvas;
    --war-color-on-surface: CanvasText;
    --war-color-border-subtle: color-mix(in srgb, CanvasText 30%, transparent);
  }
  :host([theme='dark']),
  :host([data-war-theme='dark']) {
    --war-color-surface: color-mix(in srgb, CanvasText 9%, Canvas);
  }
  .panel.floating {
    inset-block-end: calc(var(--war-sheet-bottom, 0px) + 0.75rem);
    inline-size: min(calc(100% - 1.5rem), var(--war-sheet-max-width, 40rem));
    border-block-end: 1px solid
      var(--war-sheet-border, var(--war-color-border-subtle, transparent));
    border-radius: var(--war-sheet-radius, 1rem);
  }
  .panel.glass {
    background: var(--war-sheet-background, var(--war-color-surface));
  }
  @supports (backdrop-filter: blur(1px)) {
    .panel.glass {
      background: var(
        --war-sheet-background,
        color-mix(in srgb, var(--war-color-surface) 72%, transparent)
      );
      backdrop-filter: blur(18px) saturate(1.4);
    }
  }
  .panel.flush {
    inline-size: 100%;
    --war-sheet-radius: 0px;
    box-shadow: none;
  }
  .panel.radius-none {
    --war-sheet-radius: 0px;
  }
  .panel.radius-sm {
    --war-sheet-radius: 0.375rem;
  }
  .panel.radius-md {
    --war-sheet-radius: 0.75rem;
  }
  .panel.radius-lg {
    --war-sheet-radius: 1rem;
  }
  .panel.radius-xl {
    --war-sheet-radius: 1.75rem;
  }
  .panel.flat {
    border-radius: 0;
  }
  .split {
    display: grid;
    grid-template-columns: var(--war-sheet-split, 1fr) 1fr;
    gap: 1rem;
  }
  @container (max-width: 30rem) {
    .split {
      grid-template-columns: 1fr;
    }
  }
  .compact {
    --war-sheet-padding: 0.25rem 0.75rem;
  }
  .comfortable {
    --war-sheet-padding: 1rem 1.25rem;
  }
  .scaled {
    scale: 0.94;
    translate: 0 -0.75rem;
  }
  .displaced {
    translate: 0 calc(-1 * var(--war-sheet-displace, 0px));
  }
`;
function r(e, n) {
	let r = t(e);
	if (e.pushTarget) {
		if (!r.pushed) {
			let t = e.ownerDocument.querySelector(e.pushTarget);
			if (!t) return;
			let n = t.style.paddingBlockEnd;
			r.pushed = {
				element: t,
				padding: n
			}, r.sessionCleanups.push(() => {
				t.style.paddingBlockEnd = n, r.pushed = null;
			});
		}
		r.pushed.element.style.paddingBlockEnd = `${n}px`;
	}
}
function i(e) {
	e.theme === "dark" || e.theme !== "light" && e.closest("[data-theme=\"dark\"],.dark") ? e.setAttribute("data-war-theme", "dark") : e.removeAttribute("data-war-theme");
}
export { r as reserve, n as styles, i as syncTheme };
