import { r as e } from "./warui-lit.mjs";
// packages/components/dist/components/modal/features/layout.js
var t = (e) => e, n = e`
  dialog[data-placement='top'] {
    margin-block: var(--_gap) auto;
  }
  dialog[data-placement='bottom'] {
    margin-block: auto var(--_gap);
  }
  dialog[data-placement='start'] {
    margin-inline: var(--_gap) auto;
  }
  dialog[data-placement='end'] {
    margin-inline: auto var(--_gap);
  }
  dialog[data-variant='drawer'] {
    height: 100dvh;
    max-height: 100dvh;
    margin-block: 0;
    border-radius: 0;
  }
  dialog[data-variant='drawer'][data-edge='end'],
  dialog[data-variant='sheet'][data-edge='end'] {
    margin-inline: auto 0;
  }
  dialog[data-variant='drawer'][data-edge='start'],
  dialog[data-variant='sheet'][data-edge='start'] {
    margin-inline: 0 auto;
  }
  dialog[data-variant='sheet'][data-edge='bottom'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: auto 0;
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }
  dialog[data-variant='sheet'][data-edge='top'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: 0 auto;
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }
  dialog[data-mode='toast'],
  dialog[data-mode='banner'] {
    margin: auto var(--_gap) calc(var(--_gap) + var(--_stack, 0px)) auto;
    --_size: 22rem;
  }
  dialog[data-mode='banner'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin: 0 0 auto;
    inset-block-start: var(--_stack, 0px);
  }
  dialog[data-layout-kind='consent'] {
    --_size: 40rem;
    margin-block: auto var(--_gap);
  }
  dialog[data-variant='sheet'] .panel,
  dialog:not([data-full]) .panel {
    max-height: var(
      --war-modal-max-height,
      calc(100dvh - 2 * var(--war-space-md))
    );
  }
  dialog[data-safe] .panel {
    padding: env(safe-area-inset-top) env(safe-area-inset-right)
      env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  dialog[data-flush] .body {
    padding: 0;
  }
  dialog[data-compact] {
    --war-modal-padding: var(--war-space-sm);
  }
  dialog[data-compact] footer {
    flex-direction: column;
    align-items: stretch;
  }
  dialog[open][data-transition='fade'] {
    animation: war-modal-fade var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='zoom'] {
    animation: war-modal-zoom var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='slide'] {
    animation: war-modal-slide var(--_duration)
      var(--war-modal-easing, ease-out);
  }
  @keyframes war-modal-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-modal-zoom {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
  }
  @keyframes war-modal-slide {
    from {
      opacity: 0;
      transform: translateY(2rem);
    }
  }
`;
function r(e) {
	let n = t(e);
	if (!e.container || n.home) return !1;
	let r = e.ownerDocument.querySelector(e.container);
	return !r || r === e.parentNode ? !1 : (n.home = e.ownerDocument.createComment("war-modal"), e.before(n.home), r.append(e), !0);
}
function i(e) {
	let n = t(e), r = n.home;
	r && (n.home = void 0, r.isConnected && r.replaceWith(e));
}
function a(e, t) {
	let n = e.originElement?.getBoundingClientRect();
	if (!n) {
		t.style.transformOrigin = "";
		return;
	}
	let r = t.getBoundingClientRect();
	t.style.transformOrigin = `${n.x + n.width / 2 - r.x}px ${n.y + n.height / 2 - r.y}px`;
}
function o(e, n) {
	let r = t(e);
	e.compactBelow <= 0 || typeof ResizeObserver != "function" || (r.observer = new ResizeObserver(([e]) => {
		let t = e?.contentRect.width ?? 0;
		t && r.measure(t);
	}), r.observer.observe(n));
}
function s(e, n) {
	let r = t(e), i = e.ownerDocument.defaultView;
	if (!i) return;
	r.narrow = e.fullscreenBelow > 0 && i.innerWidth < e.fullscreenBelow;
	let a = i.visualViewport?.height;
	if (!e.noKeyboardAware && r.unlock && a) {
		let e = i.visualViewport?.offsetTop ?? 0, t = Math.max(0, i.innerHeight - a - e);
		if (r.dialog) {
			let e = t > 80;
			r.dialog.style.marginBottom = e ? `${t}px` : "", r.dialog.style.maxHeight = e ? `calc(${a}px - env(safe-area-inset-top, 0px) - 1rem)` : "";
		}
	}
	n !== !1 && r.requestUpdate();
}
function c(e, n) {
	if (e.variant !== "sheet") return;
	let r = n.clientY;
	e.ownerDocument.addEventListener("pointerup", (n) => {
		(n.clientY - r) * (e.edge === "top" ? -1 : 1) > 80 && t(e).dismiss("swipe");
	}, { once: !0 });
}
function l(e, t, n) {
	if (e.mode === "dialog") return;
	let r = n.filter((t) => t !== e && t.mode === e.mode).reduce((e, t) => e + (t.dialog?.offsetHeight || 80) + 8, 0);
	t.style.setProperty("--_stack", `${r}px`);
}
export { a as applyOrigin, r as enterPortal, i as leavePortal, o as observe, s as onViewport, l as stackNotice, n as styles, c as swipeStart };
