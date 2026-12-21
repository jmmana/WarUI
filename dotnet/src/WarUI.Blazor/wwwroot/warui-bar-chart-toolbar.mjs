import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-bar-chart-i18n.mjs";
// packages/components/dist/components/bar-chart/bar-chart-toolbar-words.js
var r = [
	"zoomIn",
	"zoomOut",
	"reset",
	"export",
	"orientation",
	"dataTable"
], i = {
	zoomIn: "+",
	zoomOut: "−",
	zoomSelect: "⬚",
	pan: "✥",
	reset: "⟲",
	export: "⤓",
	orientation: "⇄",
	dataTable: "▦",
	fullscreen: "⛶",
	more: "⋯"
}, a = {
	toolbar: "Chart tools",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out",
	zoomSelect: "Select area to zoom",
	pan: "Pan",
	reset: "Reset view",
	export: "Export",
	orientationH: "Show as horizontal bars",
	orientationV: "Show as columns",
	dataTable: "Show data table",
	hideTable: "Hide data table",
	fullscreen: "Fullscreen",
	exitFullscreen: "Exit fullscreen",
	more: "More tools",
	menu: "Chart menu",
	shortcuts: "Keyboard shortcuts"
}, o = {
	en: a,
	es: {
		toolbar: "Herramientas del gráfico",
		zoomIn: "Ampliar",
		zoomOut: "Reducir",
		zoomSelect: "Seleccionar zona para ampliar",
		pan: "Desplazar",
		reset: "Restablecer vista",
		export: "Exportar",
		orientationH: "Ver como barras horizontales",
		orientationV: "Ver como columnas",
		dataTable: "Ver tabla de datos",
		hideTable: "Ocultar tabla de datos",
		fullscreen: "Pantalla completa",
		exitFullscreen: "Salir de pantalla completa",
		more: "Más herramientas",
		menu: "Menú del gráfico",
		shortcuts: "Atajos de teclado"
	}
}, s = {
	zoomIn: "+",
	zoomOut: "-",
	reset: "0",
	export: "e",
	orientation: "o",
	dataTable: "t",
	fullscreen: "f"
};
// packages/components/dist/components/bar-chart/bar-chart-toolbar-render.js
function c(e, t, n) {
	if (!t.overflow) return {
		items: e,
		more: []
	};
	let r = typeof t.overflow == "object" ? t.overflow.alwaysShow ?? [] : [], i = e.filter((e) => e !== "separator"), a = Math.floor(n / (t.showLabels ? 130 : 36));
	if (i.length <= a) return {
		items: e,
		more: []
	};
	let o = i.map((e, t) => ({
		item: e,
		rank: e.priority ?? -t
	})).filter(({ item: e }) => !r.includes(e.id)).sort((e, t) => e.rank - t.rank).slice(0, i.length - Math.max(0, a - 1)).map(({ item: e }) => e);
	return {
		items: e.filter((e) => e === "separator" || !o.includes(e)),
		more: i.filter((e) => o.includes(e))
	};
}
function l(t, n, r) {
	return e`<button
    type="button"
    part="tool"
    class="tool"
    data-tool="more"
    aria-haspopup="menu"
    aria-label=${t.word("more")}
    tabindex=${r === t.focus ? 0 : -1}
    @click=${(e) => {
		let r = e.currentTarget;
		t.open({
			x: r.offsetLeft,
			y: r.offsetTop + r.offsetHeight,
			title: t.word("more"),
			target: { type: "background" },
			items: n.map((e) => ({
				id: e.id,
				label: t.label(e),
				disabled: t.disabled(e),
				action: () => void t.run(e.id, "toolbar")
			})),
			from: "tool"
		}, r);
	}}
  >
    <span aria-hidden="true">${i.more}</span>
  </button>`;
}
function u(r, i) {
	let a = r.options;
	if (!r.host.toolbar || a.visible === !1) return t;
	let o = r.items();
	if (!o.some((e) => e !== "separator")) return t;
	let { items: s, more: u } = c(o, a, i), d = n(a.position, r.host.inlineReversed === !0) ?? "top", f = 0;
	return e`<div
    part="toolbar"
    role="toolbar"
    aria-label=${r.word("toolbar")}
    aria-orientation=${d === "left" || d === "right" ? "vertical" : "horizontal"}
    class="war-toolbar ${d} ${a.align ?? "end"} ${a.variant ?? "outlined"} ${a.overlay ? "overlay" : ""}"
    style="--war-tip-delay:${a.tooltip?.delay ?? 400}ms"
    @keydown=${(e) => r.rove(e)}
  >
    <slot name="toolbar-start"></slot>
    ${s.map((t) => t === "separator" ? e`<span class="separator" role="separator"></span>` : t.type === "custom" ? e`<span class="custom">${t.render?.()}</span>` : r.button(t, f++))}
    ${u.length ? l(r, u, f) : t}
    <slot name="toolbar-end"></slot>
  </div>`;
}
function d(n, r, a) {
	let o = n.options, s = n.label(r), c = o.tooltip?.enabled !== !1;
	return e`<button
    type="button"
    part="tool"
    class="tool"
    data-tool=${r.id}
    tabindex=${a === n.focus ? 0 : -1}
    aria-label=${s}
    aria-pressed=${n.pressed(r.id) ?? t}
    data-tip=${c ? s : t}
    ?disabled=${n.disabled(r)}
    @focus=${() => n.focus = a}
    @click=${(e) => n.click(r, e)}
  >
    <span aria-hidden="true"
      >${o.iconRenderer?.(r.id) ?? o.icons?.[r.id] ?? i[r.id] ?? "•"}</span
    >
    ${o.showLabels ? e`<span>${s}</span>` : t}
    ${r.badge === void 0 ? t : e`<span class="badge">${r.badge}</span>`}
  </button>`;
}
function f(e, t) {
	let n = {
		ArrowRight: 1,
		ArrowDown: 1,
		ArrowLeft: -1,
		ArrowUp: -1
	}[t.key];
	if (!n && t.key !== "Home" && t.key !== "End") return;
	let r = [...t.currentTarget.querySelectorAll("button:not([disabled]), select, input")], i = r.indexOf(t.target), a = t.key === "Home" ? 0 : t.key === "End" ? r.length - 1 : (i + n + r.length) % r.length;
	t.preventDefault(), t.stopPropagation(), r[a]?.focus();
}
function p(e, t, n) {
	if (t.run) return t.run();
	if (t.id === "export" && e.formats.length > 1) {
		let t = n.currentTarget;
		e.open({
			x: t.offsetLeft,
			y: t.offsetTop + t.offsetHeight,
			title: e.word("export"),
			target: { type: "background" },
			items: e.formats.map((t) => ({
				id: t,
				label: t.toUpperCase(),
				action: () => void e.run("export", "toolbar", t)
			})),
			from: "tool"
		}, t);
	} else e.run(t.id, "toolbar");
}
// packages/components/dist/components/bar-chart/bar-chart-toolbar-menu.js
function m(e, t) {
	let n = (t, n) => ({
		id: t,
		label: n,
		disabled: e.disabled({
			id: t,
			...e.host.toolState[t]
		}),
		action: () => void e.run(t, "contextMenu")
	});
	return [
		n("reset", e.word("reset")),
		n("orientation", e.label({ id: "orientation" })),
		{
			...n("dataTable", e.word("dataTable")),
			checked: e.host.showDataTable
		},
		{
			id: "export",
			label: e.word("export"),
			disabled: e.host.toolState.export?.disabled,
			children: e.formats.map((t) => ({
				id: t,
				label: t.toUpperCase(),
				action: () => void e.run("export", "contextMenu", t)
			}))
		},
		...t.type === "bar" ? [{
			id: "copy-value",
			label: `Copy ${t.value}`,
			action: () => void navigator.clipboard?.writeText(String(t.value))
		}] : []
	];
}
function h(e, t, n) {
	e.menu = t, e.opener = n, e.host.requestUpdate(), document.addEventListener("pointerdown", e.outside, !0), e.host.emit("context-menu-open", { target: t.target }), e.host.updateComplete.then(() => e.host.renderRoot.querySelector(".war-menu [role^=menuitem]")?.focus());
}
function g(e, t = !0) {
	(e.menu || e.help) && (e.menu = void 0, e.help = !1, document.removeEventListener("pointerdown", e.outside, !0), e.host.requestUpdate(), e.host.emit("context-menu-close", {}), t && e.opener?.focus());
}
function _(e, t) {
	for (let n of t) {
		let t = n;
		if (t === e.host) break;
		let r = t.getAttribute?.("part") ?? "";
		if (r.split(" ").includes("bar")) return e.host.describeBar(t.getAttribute("data-id") ?? "") ?? { type: "background" };
		if (r === "tick") return { type: "axis" };
		if (r.includes("legend")) return { type: "legend" };
	}
	return { type: "background" };
}
function v(e, t, n, r) {
	let i = e.host.contextMenu;
	if (!i || i !== !0 && i.enabled === !1) return !1;
	let a = e.targetOf(r), o = i === !0 ? void 0 : i.items, s = typeof o == "function" ? o(a) : o ?? e.defaultItems(a), c = e.host.getBoundingClientRect();
	return e.open({
		x: t - c.left,
		y: n - c.top,
		items: s,
		target: a,
		title: a.type === "bar" ? `${a.category} · ${a.series} · ${a.value}` : "",
		from: "context"
	}, r[0]), !0;
}
function y(e, t) {
	let n = t.target, r = [...n.closest("[role=menu]").querySelectorAll(":scope > [role^=menuitem]")], i = r.indexOf(n);
	if (t.key === "ArrowDown") r[(i + 1) % r.length]?.focus();
	else if (t.key === "ArrowUp") r[(i - 1 + r.length) % r.length]?.focus();
	else if (t.key === "ArrowRight" && n.ariaHasPopup) n.click();
	else if (t.key === "Escape" || t.key === "ArrowLeft") e.close();
	else return;
	t.preventDefault(), t.stopPropagation();
}
function b(e, t) {
	let n = e.menu;
	t.children ? (n.open = t.id, e.host.requestUpdate(), e.host.updateComplete.then(() => e.host.renderRoot.querySelector(".submenu [role^=menuitem]")?.focus())) : (e.close(), t.action?.(n.target), e.host.emit("context-menu-action", {
		id: t.id,
		target: n.target
	}));
}
function x(n, r) {
	return e`${r.map((r) => e`<button
          type="button"
          role=${r.checked === void 0 ? "menuitem" : "menuitemcheckbox"}
          tabindex="-1"
          data-item=${r.id}
          aria-checked=${r.checked ?? t}
          aria-haspopup=${r.children ? "true" : t}
          aria-expanded=${r.children ? n.menu?.open === r.id : t}
          ?disabled=${r.disabled}
          @pointerenter=${() => {
		r.children && n.menu && (n.menu.open = r.id, n.host.requestUpdate());
	}}
          @click=${() => b(n, r)}
        >
          <span aria-hidden="true"
            >${r.checked ? "✓" : r.icon ?? ""}</span
          >
          <span>${r.label}</span>
          <kbd>${r.shortcut ?? (r.children ? "▸" : "")}</kbd>
        </button>
        ${r.children && n.menu?.open === r.id ? e`<div class="submenu" role="menu" aria-label=${r.label}>
                ${n.list(r.children)}
              </div>` : t}`)}`;
}
function S(n) {
	let r = n.menu, i = n.options.shortcuts;
	return e`${r ? e`<div
          part="context-menu"
          class="war-menu"
          role="menu"
          aria-label=${r.title || n.word("menu")}
          style="left:${r.x}px;top:${r.y}px"
          @keydown=${(e) => n.menuKey(e)}
        >
          ${r.title ? e`<strong>${r.title}</strong>` : t}
          ${n.list(r.items)}
        </div>` : t}
  ${n.help && i ? e`<dl class="war-menu help" aria-label=${n.word("shortcuts")}>
          ${Object.entries({
		...s,
		...i === !0 ? {} : i.map
	}).map(([t, r]) => e`<dt><kbd>${r}</kbd></dt>
                <dd>${n.label({ id: t })}</dd>`)}
        </dl>` : t}`;
}
// packages/components/dist/components/bar-chart/bar-chart-toolbar-actions.js
async function C(e, t, n = "api", r) {
	if (e.host.toolState[t]?.disabled) return !1;
	let i = [], a = {
		id: t,
		source: n,
		options: {
			...e.options.export,
			format: r
		},
		waitUntil: (e) => i.push(e)
	};
	if (!e.host.emit("before-toolbar-action", a, { cancelable: !0 }) || (await Promise.all(i)).includes(!1)) return !1;
	let o = e.host, s = e.options.zoom?.step ?? .8;
	return t === "zoomIn" ? o.zoomBy(s) : t === "zoomOut" ? o.zoomBy(1 / s) : t === "zoomSelect" || t === "pan" ? o.setInteractionMode(o.interactionMode === t ? void 0 : t) : t === "reset" ? o.resetView(e.options.reset?.scope) : t === "orientation" ? o.setOrientation(o.plotDirection === "vertical" ? "horizontal" : "vertical") : t === "dataTable" ? o.toggleDataTable() : t === "fullscreen" ? await o.toggleFullscreen() : t === "export" && await e.exportAs(a.options.format ?? e.formats[0], a.options), o.emit("toolbar-action", {
		id: t,
		source: n
	}), !0;
}
async function w(e, t, n) {
	let r = e.host.exportOptions, { fileName: i, scale: a, background: o, dataScope: s, csvDelimiter: c } = n;
	e.host.exportOptions = Object.fromEntries(Object.entries({
		...r,
		fileName: i ?? r?.fileName,
		scale: a ?? r?.scale,
		background: o ?? r?.background,
		scope: s ?? r?.scope,
		delimiter: c ?? r?.delimiter,
		valueFormatter: n.valueFormatter ?? r?.valueFormatter
	}).filter(([, e]) => e !== void 0));
	try {
		await e.host.exportChart(t);
	} finally {
		e.host.exportOptions = r;
	}
}
function T(e) {
	return Object.fromEntries([
		...r,
		"zoomSelect",
		"pan",
		"fullscreen"
	].filter((e) => e !== "separator").map((t) => {
		let n = {
			id: t,
			...e.host.toolState[t]
		};
		return [t, {
			disabled: e.disabled(n),
			pressed: e.pressed(t)
		}];
	}));
}
function E(e, t) {
	if (t.disabled) return !0;
	let { view: n, total: r, min: i } = e.host.zoomInfo, a = n.end - n.start;
	return t.id === "zoomIn" ? a <= i : t.id === "zoomOut" || t.id === "pan" ? a >= r : t.id === "reset" && !e.host.viewChanged(e.options.reset?.scope);
}
function D(e, t) {
	if (t === "zoomSelect" || t === "pan") return e.host.interactionMode === t;
	if (t === "dataTable") return e.host.showDataTable;
	if (t === "fullscreen") return e.fullscreen;
}
function O(e, t) {
	if (t.label) return t.label;
	let { id: n } = t;
	return n === "orientation" ? e.word(e.host.plotDirection === "vertical" ? "orientationH" : "orientationV") : n === "dataTable" && e.host.showDataTable ? e.word("hideTable") : n === "fullscreen" && e.fullscreen ? e.word("exitFullscreen") : e.options.labels?.[n] ?? e.word(n) ?? n;
}
function k(e) {
	return (e.options.items ?? r).map((t) => t === "separator" ? t : {
		...typeof t == "string" ? { id: t } : t,
		...e.host.toolState[typeof t == "string" ? t : t.id]
	}).filter((e) => e === "separator" || !e.hidden);
}
function A(e, t) {
	let n = (e.host.locale ?? "en").split("-")[0], r = e.host.messages?.[`export.${t}`];
	return e.options.labels?.[t] ?? (typeof r == "string" ? r : void 0) ?? (o[n] ?? a)[t] ?? a[t];
}
// packages/components/dist/components/bar-chart/bar-chart-toolbar.js
var j = class {
	host;
	menu;
	press;
	focus = 0;
	help = !1;
	opener;
	constructor(e) {
		this.host = e, e.addEventListener("contextmenu", this.onContextMenu), e.addEventListener("keydown", this.onKey), e.addEventListener("pointerdown", this.onPointerDown), e.addEventListener("pointerup", this.cancelPress), e.addEventListener("pointermove", this.cancelPress);
	}
	get options() {
		return typeof this.host.toolbar == "object" ? this.host.toolbar : {};
	}
	word(e) {
		return A(this, e);
	}
	label(e) {
		return O(this, e);
	}
	get fullscreen() {
		return document.fullscreenElement === this.host || this.host.hasAttribute("data-fullscreen");
	}
	items() {
		return k(this);
	}
	disabled(e) {
		return E(this, e);
	}
	pressed(e) {
		return D(this, e);
	}
	state() {
		return T(this);
	}
	async run(e, t = "api", n) {
		return C(this, e, t, n);
	}
	get formats() {
		return this.options.export?.formats ?? [
			"png",
			"svg",
			"csv",
			"json"
		];
	}
	async exportAs(e, t) {
		return w(this, e, t);
	}
	click(e, t) {
		return p(this, e, t);
	}
	button(e, t) {
		return d(this, e, t);
	}
	rove(e) {
		return f(this, e);
	}
	render(e) {
		return u(this, e);
	}
	defaultItems(e) {
		return m(this, e);
	}
	open(e, t) {
		return h(this, e, t);
	}
	outside = (e) => {
		e.composedPath().some((e) => e.classList?.contains("war-menu")) || this.close(!1);
	};
	close(e = !0) {
		return g(this, e);
	}
	targetOf(e) {
		return _(this, e);
	}
	context(e, t, n) {
		return v(this, e, t, n);
	}
	onContextMenu = (e) => {
		let { clientX: t, clientY: n } = e, r = e.composedPath();
		if (!t && !n) {
			let e = r[0].getBoundingClientRect();
			t = e.left + e.width / 2, n = e.top + e.height / 2;
		}
		this.context(t, n, r) && e.preventDefault();
	};
	onPointerDown = (e) => {
		if (e.pointerType !== "touch") return;
		let t = e.composedPath();
		this.cancelPress(), this.press = setTimeout(() => this.context(e.clientX, e.clientY, t), 500);
	};
	cancelPress = () => clearTimeout(this.press);
	onKey = (e) => {
		if (e.key === "Escape") return this.close();
		let t = e.composedPath();
		if (e.key === "F10" && e.shiftKey) {
			let n = t[0].getBoundingClientRect();
			this.context(n.left + n.width / 2, n.top + n.height / 2, t) && e.preventDefault();
			return;
		}
		let n = this.options.shortcuts;
		if (!n || e.ctrlKey || e.metaKey || e.altKey || t[0].matches?.("input, select, textarea")) return;
		let r = {
			...s,
			...n === !0 ? {} : n.map
		};
		if (e.key === "?") {
			this.help = !this.help, this.host.requestUpdate(), e.preventDefault();
			return;
		}
		let i = Object.keys(r).find((t) => r[t] === e.key);
		i && (e.preventDefault(), e.stopPropagation(), this.run(i, "shortcut"));
	};
	menuKey(e) {
		return y(this, e);
	}
	list(e) {
		return x(this, e);
	}
	overlay() {
		return S(this);
	}
	destroy() {
		clearTimeout(this.press), document.removeEventListener("pointerdown", this.outside, !0);
	}
};
export { j as ToolbarController };
