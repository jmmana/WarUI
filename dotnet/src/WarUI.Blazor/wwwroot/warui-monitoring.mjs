import { n as e } from "./warui-scheduler.mjs";
// packages/components/dist/components/alert/features/monitoring.js
var t = [
	"input",
	"change",
	"invalid"
], n = /* @__PURE__ */ new WeakMap();
function r(e) {
	let t = n.get(e);
	return t || (t = {
		sizeFrame: 0,
		renderStarted: 0,
		onValidity: (t) => {
			let n = t.currentTarget;
			e.validationText = [n, ...n.querySelectorAll("input, select, textarea")].find((e) => "validity" in e && !e.validity.valid)?.validationMessage ?? "";
		}
	}, n.set(e, t)), t;
}
function i(e) {
	e.onMetrics && (r(e).renderStarted = performance.now());
}
function a(e) {
	let t = r(e);
	o(e, t), s(e, t), e.onMetrics && t.renderStarted && e.onMetrics({
		name: "render",
		duration: performance.now() - t.renderStarted
	});
}
function o(e, n) {
	let r = e.validationFor ? e.getRootNode().getElementById?.(e.validationFor) ?? void 0 : void 0;
	if (r !== n.validated) {
		for (let e of t) n.validated?.removeEventListener(e, n.onValidity, !0), r?.addEventListener(e, n.onValidity, !0);
		n.validated = r;
	}
}
function s(t, n) {
	t.observeSize && t.open && t.isConnected ? n.sizeObserver || (typeof ResizeObserver > "u" ? e("ResizeObserver") : (n.sizeObserver = new ResizeObserver((e) => {
		let r = e.at(-1)?.contentRect;
		r && !n.sizeFrame && (n.sizeFrame = requestAnimationFrame(() => {
			n.sizeFrame = 0, t.emit("resize", {
				width: r.width,
				height: r.height
			});
		}));
	}), n.sizeObserver.observe(t))) : (n.sizeObserver?.disconnect(), n.sizeObserver = void 0);
}
function c(e) {
	let r = n.get(e);
	if (r) {
		r.sizeObserver?.disconnect(), r.sizeObserver = void 0, r.sizeFrame && cancelAnimationFrame(r.sizeFrame), r.sizeFrame = 0;
		for (let e of t) r.validated?.removeEventListener(e, r.onValidity, !0);
		r.validated = void 0;
	}
}
function l(e) {
	let t = (t) => {
		e.fallback && t.target !== e && t.target.getAttribute?.("slot") !== "icon" && e.reportContentError(t.error ?? t.type);
	};
	return {
		hostConnected() {
			e.addEventListener("error", t, !0);
			for (let n of e.querySelectorAll("img")) n.getAttribute("src") && n.complete && !n.naturalWidth && t(Object.assign(new Event("error"), { target: n }));
		},
		hostDisconnected() {
			e.removeEventListener("error", t, !0);
		}
	};
}
export { c as applyRelease, i as applyRenderStart, l as createController, a as sync };
