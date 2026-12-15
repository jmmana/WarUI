import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/bar-chart/bar-chart-access.js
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
var i = class {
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
		let n = this.options.sonification;
		if (!n) return;
		let r = this.host.barList(), i = r.find((t) => t.id === e);
		if (!i) return;
		let a = r.map((e) => e.value), o = Math.min(...a), s = Math.max(...a) - o, c = {
			value: i.value,
			normalized: s ? (i.value - o) / s : 1,
			seriesIndex: i.seriesIndex,
			categoryIndex: i.categoryIndex,
			source: t
		};
		n.onSonify(c), this.host.emit("sonify", c);
	}
	play() {
		if (this.playing) return;
		this.playing = !0;
		let e = () => {
			let t = this.host.barList(), n = t[this.at];
			if (!n) return this.stop();
			this.host.focusBar(n.category, n.series), this.sonify(n.id, "playback"), this.host.emit("playback-progress", {
				index: this.at,
				total: t.length
			}), this.at += 1, this.playTimer = setTimeout(e, this.options.sonification?.step ?? 250);
		};
		e();
	}
	pause() {
		this.playing = !1, clearTimeout(this.playTimer);
	}
	stop() {
		this.pause(), this.at = 0;
	}
	key(e, t) {
		let n = this.host.barList(), r = n.find((e) => e.id === t);
		if (!r) return !1;
		let i = (e) => e ? (this.host.focusBar(e.category, e.series), !0) : !1, a = n.filter((e) => e.seriesIndex === r.seriesIndex), o = a.indexOf(r), s = this.options.pageSize ?? 10;
		if (e.key === "PageDown") return i(a[Math.min(a.length - 1, o + s)]);
		if (e.key === "PageUp") return i(a[Math.max(0, o - s)]);
		if (e.key === "Home" || e.key === "End") {
			let t = e.key === "End";
			if (!e.ctrlKey) return i(t ? a.at(-1) : a[0]);
			let r = [...n].sort((e, t) => e.seriesIndex - t.seriesIndex || e.categoryIndex - t.categoryIndex);
			return i(t ? r.at(-1) : r[0]);
		}
		if (e.key === ">" || e.key === "<") return i(this.extreme(a, e.key === ">"));
		if (e.key === "?" && this.options.help) return this.openHelp(), !0;
		if (e.shiftKey && e.key.startsWith("Arrow") && this.host.selectionMode === "multiple") {
			let t = a[o + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1)];
			return !t || (this.host.select(`${r.category}|${r.series}`), this.host.select(`${t.category}|${t.series}`), i(t));
		}
		let { typeAhead: c } = this.options;
		if (c && /^[\p{L}\p{N}]$/u.test(e.key) && !e.ctrlKey && !e.metaKey) {
			clearTimeout(this.bufferTimer), this.buffer += e.key.toLowerCase(), this.bufferTimer = setTimeout(() => this.buffer = "", (c === !0 ? void 0 : c.timeoutMs) ?? 600);
			let t = [...a.slice(o + 1), ...a.slice(0, o + 1)], n = (e) => e.category.toLowerCase().startsWith(this.buffer);
			return i(this.buffer.length > 1 && n(r) ? r : t.find(n)), !0;
		}
		return !1;
	}
	extreme(e, t) {
		return [...e].sort((e, n) => t ? n.value - e.value : e.value - n.value)[0];
	}
	focusExtreme(e) {
		let t = this.extreme(this.host.barList(), e);
		return t ? this.host.focusBar(t.category, t.series) : !1;
	}
	rendered() {
		let { contrastCheck: e } = this.options, t = this.options.announceUpdates ?? (this.options.announceChanges ? { debounceMs: this.options.announceDebounce } : void 0), n = this.options.announcementFormatter ?? this.options.announceFormatter, r = this.host.barList(), i = JSON.stringify(r.map((e) => [
			e.category,
			e.series,
			e.value
		]));
		if (this.data && i !== this.data && t && (clearTimeout(this.announceTimer), this.announceTimer = setTimeout(() => {
			let e = this.host.barList(), t = {
				categories: new Set(e.map((e) => e.category)).size,
				series: new Set(e.map((e) => e.series)).size
			}, r = n?.(t) ?? `${this.host.label} updated: ${t.categories} categories, ${t.series} series`;
			this.host.say(r), this.host.emit("announce", { text: r });
		}, (t === !0 ? this.options.announceDebounce : t.debounceMs ?? this.options.announceDebounce) ?? 500)), this.data = i, e) {
			let e = this.contrasts().filter((e) => e.ratio < 3), t = JSON.stringify(e);
			e.length && t !== this.warned && this.host.emit("contrast-warning", { failing: e }), this.warned = t;
		}
	}
	background() {
		let e = this.host;
		for (; e;) {
			let t = getComputedStyle(e).backgroundColor;
			if (t && !/(, 0\)|transparent)/.test(t)) return t;
			e = e.parentElement ?? e.getRootNode().host;
		}
		return getComputedStyle(this.host).getPropertyValue("--war-color-surface");
	}
	contrasts() {
		let e = this.background();
		return [...new Set([...this.host.renderRoot.querySelectorAll(".bar")].map((e) => getComputedStyle(e).fill))].flatMap((t) => {
			let n = r(t, e);
			return n === void 0 ? [] : [{
				color: t,
				ratio: Math.round(n * 100) / 100
			}];
		});
	}
	audit() {
		let e = [...this.host.renderRoot.querySelectorAll(".bar")], t = (e, t, n, r) => ({
			criterion: e,
			title: t,
			status: n === void 0 ? "manual" : n ? "pass" : "fail",
			detail: n === !1 ? r : ""
		}), n = this.contrasts(), r = [
			t("1.1.1", "Text alternative", !!this.host.label && e.every((e) => e.getAttribute("aria-label")), "Set `label` and keep bar labels."),
			t("1.3.1", "Data table alternative", this.host.showDataTable || this.host.tableToggle, "Set `showDataTable` or `tableToggle`."),
			t("1.4.11", "Non-text contrast 3:1", n.length ? n.every((e) => e.ratio >= 3) : void 0, "Use darker or lighter series colors."),
			t("1.4.13", "Content on hover or focus", void 0, "Check that the tooltip can be dismissed and hovered."),
			t("2.1.1", "Keyboard access", e.some((e) => e.getAttribute("tabindex") === "0"), "No bar can be reached with Tab."),
			t("2.4.11", "Focus not obscured", void 0, "Check sticky page headers by hand.")
		];
		return this.host.emit("audit-result", { results: r }), r;
	}
	openHelp() {
		this.opener = this.host.renderRoot.activeElement, this.helpOpen = !0, this.host.requestUpdate(), this.host.emit("keyboard-help-open", {}), this.host.updateComplete.then(() => this.host.renderRoot.querySelector(".key-help button")?.focus());
	}
	closeHelp() {
		this.helpOpen = !1, this.host.requestUpdate(), this.opener?.focus();
	}
	overlay() {
		if (!this.helpOpen) return t;
		let n = [
			["Arrows", "Move between bars and series"],
			["Shift + Arrows", "Extend the selection"],
			["Home / End", "First or last bar of the series"],
			["Ctrl + Home / End", "First or last bar of the chart"],
			["Page Up / Down", `Skip ${this.options.pageSize ?? 10} bars`],
			["> / <", "Largest or smallest value"],
			["Enter / Space", "Activate the bar"],
			["Escape", "Close the tooltip or go up a level"]
		];
		return e`<div
      class="war-menu key-help"
      role="dialog"
      aria-label="Keyboard shortcuts"
      @keydown=${(e) => {
			e.key === "Escape" && (e.stopPropagation(), this.closeHelp());
		}}
    >
      <table>
        ${n.map(([t, n]) => e`<tr>
              <th><kbd>${t}</kbd></th>
              <td>${n}</td>
            </tr>`)}
      </table>
      <button type="button" @click=${() => this.closeHelp()}>Close</button>
    </div>`;
	}
	destroy() {
		this.stop(), clearTimeout(this.bufferTimer), clearTimeout(this.announceTimer), this.host.removeEventListener("focusin", this.onFocus);
	}
};
export { i as AccessController };
