import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/drawer/features/layout.js
var t = (e) => e, n = e`
  :host([keyboard-aware]) .panel {
    max-block-size: 100vh;
    max-block-size: 100dvh;
    max-block-size: var(--war-visual-viewport-height, 100dvh);
  }
  :host([content-behavior='reveal'][mode='persistent']) .panel {
    transform: none;
    box-shadow: none;
    transition: none;
  }
  :host([stagger]) .body ::slotted(*) {
    opacity: 0;
    translate: 0 0.5rem;
    transition:
      opacity 200ms,
      translate 200ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(*) {
    opacity: 1;
    translate: none;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(2)) {
    transition-delay: 80ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(3)) {
    transition-delay: 160ms;
  }
  :host([stagger]) .root[data-visible] .body ::slotted(:nth-child(n + 4)) {
    transition-delay: 240ms;
  }
  :host([unstyled]) .panel {
    background: transparent;
    box-shadow: none;
    border: 0;
    border-radius: 0;
  }
  :host([unstyled]) header,
  :host([unstyled]) footer,
  :host([unstyled]) .body {
    padding: 0;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([stagger]) .body ::slotted(*) {
      transition: none;
    }
  }
`;
function r(e) {
	let n = t(e);
	if (!e.modeMap) return;
	let r = Object.keys(e.modeMap).map(Number).filter((t) => t <= (e.modeBasis === "container" ? e.parentElement?.clientWidth ?? 0 : window.innerWidth)).sort((e, t) => t - e)[0];
	if (r === void 0) return;
	let i = e.modeMap[r], a = e.mode;
	i !== a && (e.toggleAttribute("data-instant", !0), e.closeOnModeChange && n.target && e.hide("mode-change"), e.mode = i, n.emit("mode-change", {
		previous: a,
		mode: i
	}));
}
function i(e) {
	let n = t(e);
	n.moved &&= (n.moved.element.style.cssText = n.moved.style, null);
}
function a(e) {
	let n = t(e), r = e.contentBehavior, a = e.contentTarget ?? e.previousElementSibling, o = n.phase === "opening" || n.phase === "open";
	if (r === "overlay" || e.mode !== "persistent" || !a) {
		i(e);
		return;
	}
	n.moved?.element !== a && (i(e), n.moved = {
		element: a,
		style: a.style.cssText
	});
	let s = e.resolvedPlacement, c = o ? n.pixels() : 0;
	if (a.style.cssText = n.moved.style, a.style.transition = "margin var(--war-drawer-duration, 220ms), translate var(--war-drawer-duration, 220ms)", r === "shrink") {
		a.style.setProperty(`margin-${s}`, `${c}px`);
		return;
	}
	let l = s === "left" || s === "top" ? c : -c;
	a.style.translate = s === "left" || s === "right" ? `${l}px 0` : `0 ${l}px`, r === "reveal" && (a.style.position = "relative", a.style.zIndex = "calc(var(--war-drawer-layer, 1000) + 1)", a.style.background = "var(--war-color-surface)");
}
function o(e) {
	let n = t(e), r = e.resolvedPlacement, i = e.mode === "permanent" || n.phase === "opening" || n.phase === "open", a = `--war-drawer-offset-${r}`;
	n.published && n.published !== a && e.parentElement?.style.removeProperty(n.published), e.publishOffsets && (n.published = a, e.parentElement?.style.setProperty(a, `${i ? n.pixels() : 0}px`));
}
function s(e) {
	if (!e.keyboardAware) return;
	let t = window.visualViewport?.height ?? window.innerHeight;
	e.style.setProperty("--war-visual-viewport-height", `${t}px`), t < window.innerHeight && e.querySelector(":focus")?.scrollIntoView({ block: "nearest" });
}
export { r as applyModeMap, s as onKeyboard, i as restoreContent, n as styles, a as syncContent, o as syncOffsets };
