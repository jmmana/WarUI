import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-style-map.mjs";
// packages/components/dist/components/modal/features/chrome.js
var i = (e) => e, a = {
	"": "",
	info: "ℹ",
	success: "✓",
	warning: "⚠",
	danger: "✖"
}, o = e`
  dialog[data-backdrop='blur']::backdrop {
    backdrop-filter: blur(var(--war-modal-blur, 6px));
  }
  dialog[data-backdrop='solid']::backdrop {
    background: var(--war-modal-backdrop, var(--war-color-surface));
  }
  dialog[data-backdrop='none']::backdrop {
    background: transparent;
  }
  dialog[data-elevation='1'] {
    --war-modal-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 20%, transparent);
  }
  dialog[data-elevation='2'] {
    --war-modal-shadow: 0 8px 24px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  dialog[data-elevation='3'] {
    --war-modal-shadow: 0 16px 48px
      color-mix(in srgb, var(--war-color-on-surface) 35%, transparent);
  }
  .spotlight {
    position: fixed;
    pointer-events: none;
    border: 2px solid var(--war-color-focus-ring);
    border-radius: var(--war-radius-sm);
    box-shadow: 0 0 0 100vmax
      color-mix(in srgb, var(--war-color-on-surface) 50%, transparent);
  }
  .badge {
    border-radius: 99rem;
    padding: 0 var(--war-space-xs);
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    font-size: var(--war-font-size-xs);
  }
  .icon {
    font-size: var(--war-font-size-lg);
  }
  dialog[data-severity] {
    border-block-start: 4px solid
      var(--war-modal-severity, var(--war-color-primary));
  }
  dialog[data-severity='warning'] {
    --war-modal-severity: var(--war-color-warning, var(--war-color-primary));
  }
  dialog[data-severity='danger'] {
    --war-modal-severity: var(--war-color-danger, var(--war-color-primary));
  }
  dialog[data-severity='success'] {
    --war-modal-severity: var(--war-color-success, var(--war-color-primary));
  }
  .hero {
    height: var(--war-modal-hero-height, auto);
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  dialog[data-scroll-sticky='false'] .panel {
    overflow: auto;
  }
  dialog[data-scroll-sticky='false'] .body {
    flex: none;
    overflow: visible;
  }
  dialog[data-dividers] header {
    border-bottom: 1px solid var(--war-color-border);
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    background: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
  }
  dialog[data-attention='shake'] {
    animation: war-modal-shake 300ms 2;
  }
  dialog[data-attention='pulse'] {
    animation: war-modal-zoom 300ms 2 alternate;
  }
  dialog[data-attention='outline'] {
    outline: 4px solid var(--war-color-focus-ring);
  }
  @keyframes war-modal-shake {
    25% {
      transform: translateX(-0.5rem);
    }
    75% {
      transform: translateX(0.5rem);
    }
  }
  @media (forced-colors: active) {
    .badge {
      border: 2px solid CanvasText;
    }
  }
`;
function s(e, o) {
	let s = i(e);
	if (o === "icon") return t`${e.severity || e.icon ? t`<span class="icon" part="icon" aria-hidden="true"
            >${e.icon || a[e.severity]}</span
          >` : n}${e.severity ? t`<span class="sr">${e.severity}</span>` : n}`;
	if (o === "badge") return e.headerBadge ? t`<span class="badge" part="badge">${e.headerBadge}</span>` : n;
	if (o === "overlay") return e.loading ? t`<div class="overlay" part="overlay" role="status">
          <slot name="loading"
            >${e.loadingText || s.text("loading")}</slot
          >
        </div>` : n;
	let c = e.spotlight ? e.ownerDocument.querySelector(e.spotlight) : null;
	if (!c || !e.open) return n;
	let l = c.getBoundingClientRect(), u = e.spotlightPadding;
	return t`<div
    class="spotlight"
    part="spotlight"
    aria-hidden="true"
    style=${r({
		left: `${l.x - u}px`,
		top: `${l.y - u}px`,
		width: `${l.width + 2 * u}px`,
		height: `${l.height + 2 * u}px`
	})}
  ></div>`;
}
export { s as render, o as styles };
