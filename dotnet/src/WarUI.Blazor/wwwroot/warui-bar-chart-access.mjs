import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/bar-chart/bar-chart-access-contrast.js
var n = (e) => {
	let t = e / 255;
	return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
};
function r(e, t) {
	let r = (e) => {
		let t = /^\s*#([\da-f]{6})$/i.exec(e)?.[1], r = t ? [
			0,
			2,
			4
		].map((e) => parseInt(t.slice(e, e + 2), 16)) : e.startsWith("rgb") ? e.match(/[\d.]+/g)?.map(Number) : void 0;
		return !r || r.length < 3 || r[3] === 0 ? NaN : .2126 * n(r[0]) + .7152 * n(r[1]) + .0722 * n(r[2]);
	}, [i, a] = [r(e), r(t)], o = (Math.max(i, a) + .05) / (Math.min(i, a) + .05);
	return Number.isNaN(o) ? void 0 : o;
}
// packages/components/dist/components/bar-chart/bar-chart-access-audit.js
function i(e) {
	let { contrastCheck: t } = e.options, n = e.options.announceUpdates ?? (e.options.announceChanges ? { debounceMs: e.options.announceDebounce } : void 0), r = e.options.announcementFormatter ?? e.options.announceFormatter, i = e.host.barList(), a = JSON.stringify(i.map((e) => [
		e.category,
		e.series,
		e.value
	]));
	if (e.data && a !== e.data && n && (clearTimeout(e.announceTimer), e.announceTimer = setTimeout(() => {
		let t = e.host.barList(), n = {
			categories: new Set(t.map((e) => e.category)).size,
			series: new Set(t.map((e) => e.series)).size
		}, i = r?.(n) ?? `${e.host.label} updated: ${n.categories} categories, ${n.series} series`;
		e.host.say(i), e.host.emit("announce", { text: i });
	}, (n === !0 ? e.options.announceDebounce : n.debounceMs ?? e.options.announceDebounce) ?? 500)), e.data = a, t) {
		let t = e.contrasts().filter((e) => e.ratio < 3), n = JSON.stringify(t);
		t.length && n !== e.warned && e.host.emit("contrast-warning", { failing: t }), e.warned = n;
	}
}
function a(e) {
	let t = e.host;
	for (; t;) {
		let e = getComputedStyle(t).backgroundColor;
		if (e && !/(, 0\)|transparent)/.test(e)) return e;
		t = t.parentElement ?? t.getRootNode().host;
	}
	return getComputedStyle(e.host).getPropertyValue("--war-color-surface");
}
function o(e) {
	let t = e.background();
	return [...new Set([...e.host.renderRoot.querySelectorAll(".bar")].map((e) => getComputedStyle(e).fill))].flatMap((e) => {
		let n = r(e, t);
		return n === void 0 ? [] : [{
			color: e,
			ratio: Math.round(n * 100) / 100
		}];
	});
}
function s(e, t, n, r) {
	return {
		criterion: e,
		title: t,
		status: n === void 0 ? "manual" : n ? "pass" : "fail",
		detail: n === !1 ? r : ""
	};
}
function c(e) {
	let t = [...e.host.renderRoot.querySelectorAll(".bar")], n = e.contrasts(), r = [
		s("1.1.1", "Text alternative", !!e.host.label && t.every((e) => e.getAttribute("aria-label")), "Set `label` and keep bar labels."),
		s("1.3.1", "Data table alternative", e.host.showDataTable || e.host.tableToggle, "Set `showDataTable` or `tableToggle`."),
		s("1.4.11", "Non-text contrast 3:1", n.length ? n.every((e) => e.ratio >= 3) : void 0, "Use darker or lighter series colors."),
		s("1.4.13", "Content on hover or focus", void 0, "Check that the tooltip can be dismissed and hovered."),
		s("2.1.1", "Keyboard access", t.some((e) => e.getAttribute("tabindex") === "0"), "No bar can be reached with Tab."),
		s("2.4.11", "Focus not obscured", void 0, "Check sticky page headers by hand.")
	];
	return e.host.emit("audit-result", { results: r }), r;
}
// packages/components/dist/components/bar-chart/bar-chart-access-help.js
function l(e) {
	e.opener = e.host.renderRoot.activeElement, e.helpOpen = !0, e.host.requestUpdate(), e.host.emit("keyboard-help-open", {}), e.host.updateComplete.then(() => e.host.renderRoot.querySelector(".key-help button")?.focus());
}
function u(e) {
	e.helpOpen = !1, e.host.requestUpdate(), e.opener?.focus();
}
function d(n) {
	if (!n.helpOpen) return t;
	let r = [
		["Arrows", "Move between bars and series"],
		["Shift + Arrows", "Extend the selection"],
		["Home / End", "First or last bar of the series"],
		["Ctrl + Home / End", "First or last bar of the chart"],
		["Page Up / Down", `Skip ${n.options.pageSize ?? 10} bars`],
		["> / <", "Largest or smallest value"],
		["Enter / Space", "Activate the bar"],
		["Escape", "Close the tooltip or go up a level"]
	];
	return e`<div
    class="war-menu key-help"
    role="dialog"
    aria-label="Keyboard shortcuts"
    @keydown=${(e) => {
		e.key === "Escape" && (e.stopPropagation(), u(n));
	}}
  >
    <table>
      ${r.map(([t, n]) => e`<tr>
            <th><kbd>${t}</kbd></th>
            <td>${n}</td>
          </tr>`)}
    </table>
    <button type="button" @click=${() => u(n)}>Close</button>
  </div>`;
}
// packages/components/dist/components/bar-chart/bar-chart-access-keys.js
function f(e) {
	let { c: t, event: n, bars: r, row: i, at: a, go: o } = e, s = t.options.pageSize ?? 10;
	if (n.key === "PageDown") return o(i[Math.min(i.length - 1, a + s)]);
	if (n.key === "PageUp") return o(i[Math.max(0, a - s)]);
	if (n.key === "Home" || n.key === "End") {
		let e = n.key === "End";
		if (!n.ctrlKey) return o(e ? i.at(-1) : i[0]);
		let t = [...r].sort((e, t) => e.seriesIndex - t.seriesIndex || e.categoryIndex - t.categoryIndex);
		return o(e ? t.at(-1) : t[0]);
	}
	if (n.key === ">" || n.key === "<") return o(g(t, i, n.key === ">"));
	if (n.key === "?" && t.options.help) return l(t), !0;
}
function p(e) {
	let { c: t, event: n, row: r, bar: i, at: a, go: o } = e;
	if (!(n.shiftKey && n.key.startsWith("Arrow") && t.host.selectionMode === "multiple")) return;
	let s = r[a + (n.key === "ArrowRight" || n.key === "ArrowDown" ? 1 : -1)];
	return !s || (t.host.select(`${i.category}|${i.series}`), t.host.select(`${s.category}|${s.series}`), o(s));
}
function m(e) {
	let { c: t, event: n, row: r, bar: i, at: a, go: o } = e, { typeAhead: s } = t.options;
	if (!s || !/^[\p{L}\p{N}]$/u.test(n.key) || n.ctrlKey || n.metaKey) return;
	clearTimeout(t.bufferTimer), t.buffer += n.key.toLowerCase(), t.bufferTimer = setTimeout(() => t.buffer = "", (s === !0 ? void 0 : s.timeoutMs) ?? 600);
	let c = [...r.slice(a + 1), ...r.slice(0, a + 1)], l = (e) => e.category.toLowerCase().startsWith(t.buffer);
	return o(t.buffer.length > 1 && l(i) ? i : c.find(l)), !0;
}
function h(e, t, n) {
	let r = e.host.barList(), i = r.find((e) => e.id === n);
	if (!i) return !1;
	let a = (t) => t ? (e.host.focusBar(t.category, t.series), !0) : !1, o = r.filter((e) => e.seriesIndex === i.seriesIndex), s = {
		c: e,
		event: t,
		bars: r,
		row: o,
		bar: i,
		at: o.indexOf(i),
		go: a
	};
	return f(s) ?? p(s) ?? m(s) ?? !1;
}
function g(e, t, n) {
	return [...t].sort((e, t) => n ? t.value - e.value : e.value - t.value)[0];
}
function _(e, t) {
	let n = g(e, e.host.barList(), t);
	return n ? e.host.focusBar(n.category, n.series) : !1;
}
// packages/components/dist/components/bar-chart/bar-chart-access-sonify.js
function v(e, t, n) {
	let r = e.options.sonification;
	if (!r) return;
	let i = e.host.barList(), a = i.find((e) => e.id === t);
	if (!a) return;
	let o = i.map((e) => e.value), s = Math.min(...o), c = Math.max(...o) - s, l = {
		value: a.value,
		normalized: c ? (a.value - s) / c : 1,
		seriesIndex: a.seriesIndex,
		categoryIndex: a.categoryIndex,
		source: n
	};
	r.onSonify(l), e.host.emit("sonify", l);
}
function y(e) {
	if (e.playing) return;
	e.playing = !0;
	let t = () => {
		let n = e.host.barList(), r = n[e.at];
		if (!r) return e.stop();
		e.host.focusBar(r.category, r.series), e.sonify(r.id, "playback"), e.host.emit("playback-progress", {
			index: e.at,
			total: n.length
		}), e.at += 1, e.playTimer = setTimeout(t, e.options.sonification?.step ?? 250);
	};
	t();
}
function b(e) {
	e.playing = !1, clearTimeout(e.playTimer);
}
function x(e) {
	e.pause(), e.at = 0;
}
// packages/components/dist/components/bar-chart/bar-chart-access.js
var S = class {
	host;
	buffer = "";
	bufferTimer;
	announceTimer;
	playTimer;
	at = 0;
	data = "";
	warned = "";
	helpOpen = !1;
	opener;
	playing = !1;
	constructor(e) {
		this.host = e, e.addEventListener("focusin", this.onFocus);
	}
	get options() {
		return this.host.accessibility ?? {};
	}
	onFocus = (e) => {
		let t = e.composedPath()[0], n = t.getAttribute?.("data-id");
		n && t.getAttribute("part")?.startsWith("bar") && this.sonify(n, "focus");
	};
	sonify(e, t) {
		return v(this, e, t);
	}
	play() {
		return y(this);
	}
	pause() {
		return b(this);
	}
	stop() {
		return x(this);
	}
	key(e, t) {
		return h(this, e, t);
	}
	focusExtreme(e) {
		return _(this, e);
	}
	rendered() {
		return i(this);
	}
	background() {
		return a(this);
	}
	contrasts() {
		return o(this);
	}
	audit() {
		return c(this);
	}
	overlay() {
		return d(this);
	}
	destroy() {
		this.stop(), clearTimeout(this.bufferTimer), clearTimeout(this.announceTimer), this.host.removeEventListener("focusin", this.onFocus);
	}
};
export { S as AccessController };
