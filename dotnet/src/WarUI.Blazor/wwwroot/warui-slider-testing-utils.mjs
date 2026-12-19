// packages/components/dist/components/slider/slider-testing-queries.js
function e(e) {
	let t = e.getPortalRoot?.();
	return t?.querySelector("[role=\"slider\"]") ? t : e.shadowRoot ?? e;
}
function t(t) {
	let n = e(t).querySelector("[role=\"slider\"]") ?? t.shadowRoot?.querySelector("[role=\"slider\"]");
	if (!n) throw Error("WarSlider accessible role=\"slider\" thumb element not rendered.");
	return n;
}
function n(n) {
	let r = e(n), i = t(n).closest("[part~=\"track\"]") ?? r.querySelector("[part~=\"track\"]") ?? r.querySelector(".track");
	if (!i) throw Error("WarSlider track element not rendered.");
	return i;
}
function r(e) {
	let n = t(e), r = n.getAttribute("role");
	if (r !== "slider") throw Error(`Expected thumb role="slider", received "${r}".`);
	let i = n.getAttribute("aria-valuenow");
	if (i === null || i === "") throw Error("Expected thumb aria-valuenow attribute to be populated.");
	if (!n.getAttribute("aria-label") && !n.getAttribute("aria-labelledby")) throw Error("Expected thumb to expose an accessible name (aria-label or aria-labelledby).");
}
// packages/components/dist/components/slider/slider-testing-pointer.js
async function i(e, t, i = {}) {
	await e.updateComplete;
	let s = e.getState();
	if (s.disabled || s.readOnly) return s.rawValue;
	i.verifyA11y !== !1 && r(e);
	let c = n(e), l = c.getBoundingClientRect(), u = l.width > 0 ? l.width : 200, d = l.height > 0 ? l.height : 20, f = l.width > 0 ? l.left : 0, p = l.height > 0 ? l.top : 0, m = a(l, c, f, p, u, d);
	try {
		let n = s.max - s.min;
		return o((e) => n <= 0 ? 0 : Math.min(1, Math.max(0, (e - s.min) / n)), s, t, i, (e) => {
			let t = s.direction === "rtl" && s.orientation === "horizontal";
			if (s.orientation === "vertical") {
				let t = p + (1 - e) * d;
				return {
					clientX: f + u / 2,
					clientY: t
				};
			}
			let n = t ? 1 - e : e;
			return {
				clientX: f + n * u,
				clientY: p + d / 2
			};
		}, c), await e.updateComplete, e.getRawValue();
	} finally {
		m && (c.getBoundingClientRect = m);
	}
}
function a(e, t, n, r, i, a) {
	return e.width > 0 ? null : (() => {
		let e = t.getBoundingClientRect.bind(t);
		return t.getBoundingClientRect = () => ({
			left: n,
			top: r,
			right: n + i,
			bottom: r + a,
			width: i,
			height: a,
			x: n,
			y: r,
			toJSON: () => ({})
		}), e;
	})();
}
function o(e, t, n, r, i, a) {
	let o = e(t.rawValue), s = e(n), c = Math.max(1, r.steps ?? 4), l = r.pointerId ?? 1, u = i(o);
	a.dispatchEvent(new PointerEvent("pointerdown", {
		pointerId: l,
		button: 0,
		clientX: u.clientX,
		clientY: u.clientY,
		bubbles: !0,
		composed: !0
	}));
	for (let e = 1; e <= c; e += 1) {
		let t = i(o + (s - o) * e / c);
		a.dispatchEvent(new PointerEvent("pointermove", {
			pointerId: l,
			clientX: t.clientX,
			clientY: t.clientY,
			bubbles: !0,
			composed: !0
		}));
	}
	let d = i(s);
	a.dispatchEvent(new PointerEvent("pointerup", {
		pointerId: l,
		button: 0,
		clientX: d.clientX,
		clientY: d.clientY,
		bubbles: !0,
		composed: !0
	}));
}
async function s(e, n, i = {}) {
	await e.updateComplete, i.verifyA11y !== !1 && r(e);
	let a = t(e), o = Math.max(1, i.repeat ?? 1);
	for (let e = 0; e < o; e += 1) a.dispatchEvent(new KeyboardEvent("keydown", {
		key: n,
		shiftKey: !!i.shiftKey,
		altKey: !!i.altKey,
		ctrlKey: !!i.ctrlKey,
		metaKey: !!i.metaKey,
		bubbles: !0,
		composed: !0,
		cancelable: !0
	})), a.dispatchEvent(new KeyboardEvent("keyup", {
		key: n,
		shiftKey: !!i.shiftKey,
		altKey: !!i.altKey,
		ctrlKey: !!i.ctrlKey,
		metaKey: !!i.metaKey,
		bubbles: !0,
		composed: !0
	}));
	return await e.updateComplete, e.getRawValue();
}
async function c(e, t) {
	await e.updateComplete;
	let n = e.getState(), r = Math.min(1, Math.max(0, t));
	return i(e, n.min + r * (n.max - n.min), { steps: 1 });
}
// packages/components/dist/components/slider/slider-testing-state.js
function l(e, t) {
	let n = e.getState();
	r(e);
	for (let [e, r] of Object.entries(t)) {
		let t = n[e];
		if (r !== t) throw Error(`WarSlider state mismatch for "${e}": expected ${JSON.stringify(r)}, got ${JSON.stringify(t)}.`);
	}
}
async function u(e, t) {
	return await e.updateComplete, t.label !== void 0 && (e.label = t.label), t.min !== void 0 && (e.min = t.min), t.max !== void 0 && (e.max = t.max), t.step !== void 0 && (e.step = t.step), t.stops !== void 0 && (e.stops = t.stops), t.marks !== void 0 && (e.marks = t.marks), t.disabled !== void 0 && (e.disabled = t.disabled), t.readOnly !== void 0 && (e.readOnly = t.readOnly), t.defaultValue !== void 0 && (e.defaultValue = t.defaultValue), t.model !== void 0 && (e.model = t.model), t.value !== void 0 && (e.value = t.value), await e.updateComplete, e.getState();
}
// packages/components/dist/components/slider/slider-testing-interact.js
async function d(e) {
	let t = e.shadowRoot?.querySelector("button[aria-haspopup=\"dialog\"]");
	return t ? t.click() : e.openPopover?.(), await e.updateComplete, e.getRawValue();
}
async function f(t) {
	let n = e(t).querySelector("[role=\"dialog\"]")?.querySelector("[part=\"popover-close\"]");
	return n ? n.click() : t.closePopover?.(!0), await t.updateComplete, t.getRawValue();
}
async function p(t) {
	return (e(t).querySelector("[role=\"dialog\"]")?.querySelector("[part=\"popover-apply\"]"))?.click(), await t.updateComplete, t.getRawValue();
}
async function m(e, t) {
	let n = [...e.shadowRoot?.querySelectorAll("[part=\"preset\"]") ?? []], r = t.label === void 0 ? n[t.index ?? 0] : n.find((e) => e.textContent?.trim() === t.label);
	if (!r) throw Error("Matching preset button not found.");
	return r.click(), await e.updateComplete, e.getRawValue();
}
async function h(e, t) {
	switch (await e.updateComplete, t.type) {
		case "drag": return i(e, t.value, {
			steps: t.steps,
			verifyA11y: t.verifyA11y
		});
		case "key": return s(e, t.key, {
			shiftKey: t.shiftKey,
			altKey: t.altKey,
			repeat: t.repeat,
			verifyA11y: t.verifyA11y
		});
		case "track": return c(e, t.ratio);
		case "increment": return s(e, "ArrowRight", { repeat: t.steps ?? 1 });
		case "decrement": return s(e, "ArrowLeft", { repeat: t.steps ?? 1 });
		case "open-popover": return d(e);
		case "close-popover": return f(e);
		case "apply-popover": return p(e);
		case "preset": return m(e, t);
		case "reset": return e.reset?.(), await e.updateComplete, e.getRawValue();
	}
}
function g(t) {
	let n = t.getState(), r = e(t), i = r.querySelector("[role=\"slider\"]"), a = r.querySelector("[role=\"dialog\"]");
	return {
		...n,
		role: i?.getAttribute("role") ?? null,
		ariaValueNow: i?.getAttribute("aria-valuenow") ?? null,
		ariaValueText: i?.getAttribute("aria-valuetext") ?? null,
		ariaValueMin: i?.getAttribute("aria-valuemin") ?? null,
		ariaValueMax: i?.getAttribute("aria-valuemax") ?? null,
		ariaLabel: i?.getAttribute("aria-label") ?? i?.getAttribute("aria-labelledby") ?? null,
		ariaInvalid: i?.getAttribute("aria-invalid") ?? null,
		portalOpen: !!a
	};
}
// packages/components/dist/components/slider/slider-testing-utils.js
function _(e = "vanilla") {
	return {
		framework: e,
		setData: u,
		interact: h,
		readState: g,
		dragTo: i,
		pressKey: s,
		clickTrack: c,
		assertState: l,
		findSlider(t) {
			let n = t.querySelector("war-slider") ?? Array.from(t.querySelectorAll("*")).find((e) => !!e.shadowRoot?.querySelector("[role=\"slider\"]"));
			if (!n) throw Error(`Could not locate WarSlider element in ${e} test container.`);
			return n;
		}
	};
}
var v = _("vanilla"), y = {
	dragTo: i,
	pressKey: s,
	clickTrack: c,
	assertState: l,
	setData: u,
	interact: h,
	readState: g,
	forFramework: _
};
export { g as a, c, h as i, i as l, _ as n, l as o, v as r, u as s, y as t, s as u };
