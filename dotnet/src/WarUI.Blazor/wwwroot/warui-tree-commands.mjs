import "./warui-lit.mjs";
import { n as e } from "./warui-dev-warn.mjs";
import { o as t } from "./warui-tree-columns.mjs";
// packages/components/dist/components/tree-grid/tree-commands.js
var n = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	"Tab",
	"Enter",
	"Space",
	"Escape",
	"?"
]), r = () => typeof navigator < "u" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || "");
function i(e) {
	let t = e.split("+").map((e) => e.trim()).filter(Boolean), n = {
		mod: !1,
		ctrl: !1,
		alt: !1,
		shift: !1,
		meta: !1,
		key: ""
	};
	for (let e of t) {
		let t = e.toLowerCase();
		t === "mod" ? n.mod = !0 : t === "ctrl" || t === "control" ? n.ctrl = !0 : t === "alt" || t === "option" ? n.alt = !0 : t === "shift" ? n.shift = !0 : t === "meta" || t === "cmd" ? n.meta = !0 : n.key = e.length === 1 ? e.toLowerCase() : e;
	}
	return n;
}
function a(e, t) {
	let n = i(e), a = r(), o = n.ctrl || n.mod && !a, s = n.meta || n.mod && a;
	return (t.key.length === 1 ? t.key.toLowerCase() : t.key) === n.key && t.ctrlKey === o && t.metaKey === s && t.altKey === n.alt && (t.key.length > 1 || t.shiftKey === n.shift);
}
function o(e) {
	let t = r();
	return e.split("+").map((e) => e.toLowerCase() === "mod" ? t ? "⌘" : "Ctrl" : e).join("+");
}
function s(e) {
	let t = r();
	return e.split("+").map((e) => {
		let n = e.toLowerCase();
		return n === "mod" ? t ? "Meta" : "Control" : n === "ctrl" ? "Control" : e.length === 1 ? e.toUpperCase() : e;
	}).join("+");
}
var c = class {
	grid;
	static properties = {
		commands: { attribute: !1 },
		onCommandExecuted: { attribute: !1 }
	};
	map = /* @__PURE__ */ new Map();
	fromProp;
	version = 0;
	constructor(e) {
		this.grid = e;
		let t = e, n = (e) => this.map.set(e.id, e);
		n({
			id: "tree.expandAll",
			label: "Expand all",
			run: () => t.expandAll(),
			isEnabled: () => this.hasCollapsed()
		}), n({
			id: "tree.collapseAll",
			label: "Collapse all",
			run: () => t.collapseAll(),
			isEnabled: () => this.hasExpanded()
		}), n({
			id: "tree.density",
			label: "Density",
			run: () => this.cycleDensity()
		}), n({
			id: "tree.export",
			label: "Export",
			run: () => t.exportCsv()
		}), n({
			id: "tree.quickFilter",
			label: "Quick filter",
			run: () => t.renderRoot?.querySelector(".tb-search")?.focus()
		});
	}
	get g() {
		return this.grid;
	}
	hasCollapsed() {
		let e = !1;
		return this.grid.forEachNode((t) => {
			!e && t.children?.length && !this.grid.api.isExpanded(t.id) && (e = !0);
		}), e;
	}
	hasExpanded() {
		let e = !1;
		return this.grid.forEachNode((t) => {
			!e && t.children?.length && this.grid.api.isExpanded(t.id) && (e = !0);
		}), e;
	}
	cycleDensity() {
		let e = [
			"compact",
			"comfortable",
			"spacious"
		].filter((e) => e in t()), n = e.length ? e : Object.keys(t()), r = this.grid, i = n[(n.indexOf(r.density ?? "") + 1) % n.length];
		return r.density = i, i;
	}
	sync(e) {
		if (e.has("commands") && this.g.commands !== this.fromProp) {
			for (let e of this.fromProp ?? []) this.map.delete(e.id);
			this.fromProp = this.g.commands;
			for (let e of this.fromProp ?? []) this.register(e);
		}
	}
	register(t) {
		this.map.has(t.id) && !this.fromProp?.includes(t) && e("war-tree-grid", `command "${t.id}" replaced`, !0);
		let r = t;
		if (t.shortcut) {
			let a = i(t.shortcut), o = !a.mod && !a.ctrl && !a.alt && !a.meta;
			if (!a.key || o && n.has(a.key)) e("war-tree-grid", `shortcut "${t.shortcut}" of command "${t.id}" conflicts with built-in navigation and was rejected`, !0), r = {
				...t,
				shortcut: void 0
			};
			else {
				let n = [...this.map.values()].find((e) => e.id !== t.id && e.shortcut && JSON.stringify(i(e.shortcut)) === JSON.stringify(a));
				n && e("war-tree-grid", `shortcut "${t.shortcut}" of command "${t.id}" conflicts with command "${n.id}"`, !0);
			}
		}
		return this.map.set(r.id, r), this.version++, this.grid.requestUpdate(), () => this.unregister(t.id);
	}
	setShortcut(e, t) {
		let n = this.map.get(e);
		return n ? (this.map.delete(e), this.register({
			...n,
			shortcut: t
		}), !0) : !1;
	}
	shortcutList() {
		return this.list().filter((e) => e.shortcut).map((e) => ({
			id: e.id,
			label: e.label ?? e.id,
			shortcut: o(e.shortcut)
		}));
	}
	onKeydown(e) {
		if (e.isComposing) return !1;
		let t = !!e.target?.closest?.("input,select,textarea,[contenteditable],[data-custom-editor]");
		for (let n of this.map.values()) {
			if (!n.shortcut || !a(n.shortcut, e) || t && !n.allowInEditor) continue;
			let r = this.grid.a11y.focusedCell, i = {
				key: r?.rowId,
				columnId: r?.colId
			};
			return this.canExecute(n.id, i) ? (e.preventDefault(), this.execute(n.id, i).catch(() => void 0), !0) : !1;
		}
		return !1;
	}
	unregister(e) {
		let t = this.map.delete(e);
		return t && (this.version++, this.grid.requestUpdate()), t;
	}
	get(e) {
		return this.map.get(e);
	}
	list() {
		return [...this.map.values()];
	}
	canExecute(e, t = {}) {
		let n = this.map.get(e);
		if (!n) return !1;
		try {
			return !n.isEnabled || n.isEnabled(this.context(t));
		} catch {
			return !1;
		}
	}
	context(e = {}) {
		return {
			api: this.grid.api,
			...e
		};
	}
	async execute(e, t = {}) {
		let n = this.map.get(e);
		if (!n) throw Error(`Unknown command "${e}"`);
		let r = this.context(t);
		if (!this.canExecute(e, t)) throw Error(`Command "${e}" is disabled`);
		let i = await n.run(r);
		return this.g.onCommandExecuted?.({
			id: e,
			result: i,
			context: r
		}), this.grid.emit("command-executed", { id: e }, { cancelable: !1 }), i;
	}
};
export { s as n, o as r, c as t };
