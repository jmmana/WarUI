import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { r as n } from "./warui-bar-chart-i18n.mjs";
// packages/components/dist/components/bar-chart/bar-chart-toolbar.js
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
}, c = class {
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
		let t = (this.host.locale ?? "en").split("-")[0], n = this.host.messages?.[`export.${e}`];
		return this.options.labels?.[e] ?? (typeof n == "string" ? n : void 0) ?? (o[t] ?? a)[e] ?? a[e];
	}
	label(e) {
		if (e.label) return e.label;
		let { id: t } = e;
		return t === "orientation" ? this.word(this.host.plotDirection === "vertical" ? "orientationH" : "orientationV") : t === "dataTable" && this.host.showDataTable ? this.word("hideTable") : t === "fullscreen" && this.fullscreen ? this.word("exitFullscreen") : this.options.labels?.[t] ?? this.word(t) ?? t;
	}
	get fullscreen() {
		return document.fullscreenElement === this.host || this.host.hasAttribute("data-fullscreen");
	}
	items() {
		return (this.options.items ?? r).map((e) => e === "separator" ? e : {
			...typeof e == "string" ? { id: e } : e,
			...this.host.toolState[typeof e == "string" ? e : e.id]
		}).filter((e) => e === "separator" || !e.hidden);
	}
	disabled(e) {
		if (e.disabled) return !0;
		let { view: t, total: n, min: r } = this.host.zoomInfo, i = t.end - t.start;
		return e.id === "zoomIn" ? i <= r : e.id === "zoomOut" || e.id === "pan" ? i >= n : e.id === "reset" && !this.host.viewChanged(this.options.reset?.scope);
	}
	pressed(e) {
		if (e === "zoomSelect" || e === "pan") return this.host.interactionMode === e;
		if (e === "dataTable") return this.host.showDataTable;
		if (e === "fullscreen") return this.fullscreen;
	}
	state() {
		return Object.fromEntries([
			...r,
			"zoomSelect",
			"pan",
			"fullscreen"
		].filter((e) => e !== "separator").map((e) => {
			let t = {
				id: e,
				...this.host.toolState[e]
			};
			return [e, {
				disabled: this.disabled(t),
				pressed: this.pressed(e)
			}];
		}));
	}
	async run(e, t = "api", n) {
		if (this.host.toolState[e]?.disabled) return !1;
		let r = [], i = {
			id: e,
			source: t,
			options: {
				...this.options.export,
				format: n
			},
			waitUntil: (e) => r.push(e)
		};
		if (!this.host.emit("before-toolbar-action", i, { cancelable: !0 }) || (await Promise.all(r)).includes(!1)) return !1;
		let a = this.host, o = this.options.zoom?.step ?? .8;
		return e === "zoomIn" ? a.zoomBy(o) : e === "zoomOut" ? a.zoomBy(1 / o) : e === "zoomSelect" || e === "pan" ? a.setInteractionMode(a.interactionMode === e ? void 0 : e) : e === "reset" ? a.resetView(this.options.reset?.scope) : e === "orientation" ? a.setOrientation(a.plotDirection === "vertical" ? "horizontal" : "vertical") : e === "dataTable" ? a.toggleDataTable() : e === "fullscreen" ? await a.toggleFullscreen() : e === "export" && await this.exportAs(i.options.format ?? this.formats[0], i.options), a.emit("toolbar-action", {
			id: e,
			source: t
		}), !0;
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
		let n = this.host.exportOptions, { fileName: r, scale: i, background: a, dataScope: o, csvDelimiter: s } = t;
		this.host.exportOptions = Object.fromEntries(Object.entries({
			...n,
			fileName: r ?? n?.fileName,
			scale: i ?? n?.scale,
			background: a ?? n?.background,
			scope: o ?? n?.scope,
			delimiter: s ?? n?.delimiter,
			valueFormatter: t.valueFormatter ?? n?.valueFormatter
		}).filter(([, e]) => e !== void 0));
		try {
			await this.host.exportChart(e);
		} finally {
			this.host.exportOptions = n;
		}
	}
	click(e, t) {
		if (e.run) return e.run();
		if (e.id === "export" && this.formats.length > 1) {
			let e = t.currentTarget;
			this.open({
				x: e.offsetLeft,
				y: e.offsetTop + e.offsetHeight,
				title: this.word("export"),
				target: { type: "background" },
				items: this.formats.map((e) => ({
					id: e,
					label: e.toUpperCase(),
					action: () => void this.run("export", "toolbar", e)
				})),
				from: "tool"
			}, e);
		} else this.run(e.id, "toolbar");
	}
	button(n, r) {
		let a = this.options, o = this.label(n), s = a.tooltip?.enabled !== !1;
		return e`<button
      type="button"
      part="tool"
      class="tool"
      data-tool=${n.id}
      tabindex=${r === this.focus ? 0 : -1}
      aria-label=${o}
      aria-pressed=${this.pressed(n.id) ?? t}
      data-tip=${s ? o : t}
      ?disabled=${this.disabled(n)}
      @focus=${() => this.focus = r}
      @click=${(e) => this.click(n, e)}
    >
      <span aria-hidden="true"
        >${a.iconRenderer?.(n.id) ?? a.icons?.[n.id] ?? i[n.id] ?? "•"}</span
      >
      ${a.showLabels ? e`<span>${o}</span>` : t}
      ${n.badge === void 0 ? t : e`<span class="badge">${n.badge}</span>`}
    </button>`;
	}
	rove(e) {
		let t = {
			ArrowRight: 1,
			ArrowDown: 1,
			ArrowLeft: -1,
			ArrowUp: -1
		}[e.key];
		if (!t && e.key !== "Home" && e.key !== "End") return;
		let n = [...e.currentTarget.querySelectorAll("button:not([disabled]), select, input")], r = n.indexOf(e.target), i = e.key === "Home" ? 0 : e.key === "End" ? n.length - 1 : (r + t + n.length) % n.length;
		e.preventDefault(), e.stopPropagation(), n[i]?.focus();
	}
	render(r) {
		let a = this.options;
		if (!this.host.toolbar || a.visible === !1) return t;
		let o = this.items();
		if (!o.some((e) => e !== "separator")) return t;
		let s = [];
		if (a.overflow) {
			let e = typeof a.overflow == "object" ? a.overflow.alwaysShow ?? [] : [], t = o.filter((e) => e !== "separator"), n = Math.floor(r / (a.showLabels ? 130 : 36));
			if (t.length > n) {
				let r = t.map((e, t) => ({
					item: e,
					rank: e.priority ?? -t
				})).filter(({ item: t }) => !e.includes(t.id)).sort((e, t) => e.rank - t.rank).slice(0, t.length - Math.max(0, n - 1)).map(({ item: e }) => e);
				s = t.filter((e) => r.includes(e)), o = o.filter((e) => e === "separator" || !r.includes(e));
			}
		}
		let c = n(a.position, this.host.inlineReversed === !0) ?? "top", l = 0;
		return e`<div
      part="toolbar"
      role="toolbar"
      aria-label=${this.word("toolbar")}
      aria-orientation=${c === "left" || c === "right" ? "vertical" : "horizontal"}
      class="war-toolbar ${c} ${a.align ?? "end"} ${a.variant ?? "outlined"} ${a.overlay ? "overlay" : ""}"
      style="--war-tip-delay:${a.tooltip?.delay ?? 400}ms"
      @keydown=${(e) => this.rove(e)}
    >
      <slot name="toolbar-start"></slot>
      ${o.map((t) => t === "separator" ? e`<span class="separator" role="separator"></span>` : t.type === "custom" ? e`<span class="custom">${t.render?.()}</span>` : this.button(t, l++))}
      ${s.length ? e`<button
              type="button"
              part="tool"
              class="tool"
              data-tool="more"
              aria-haspopup="menu"
              aria-label=${this.word("more")}
              tabindex=${l === this.focus ? 0 : -1}
              @click=${(e) => {
			let t = e.currentTarget;
			this.open({
				x: t.offsetLeft,
				y: t.offsetTop + t.offsetHeight,
				title: this.word("more"),
				target: { type: "background" },
				items: s.map((e) => ({
					id: e.id,
					label: this.label(e),
					disabled: this.disabled(e),
					action: () => void this.run(e.id, "toolbar")
				})),
				from: "tool"
			}, t);
		}}
            >
              <span aria-hidden="true">${i.more}</span>
            </button>` : t}
      <slot name="toolbar-end"></slot>
    </div>`;
	}
	defaultItems(e) {
		let t = (e, t) => ({
			id: e,
			label: t,
			disabled: this.disabled({
				id: e,
				...this.host.toolState[e]
			}),
			action: () => void this.run(e, "contextMenu")
		});
		return [
			t("reset", this.word("reset")),
			t("orientation", this.label({ id: "orientation" })),
			{
				...t("dataTable", this.word("dataTable")),
				checked: this.host.showDataTable
			},
			{
				id: "export",
				label: this.word("export"),
				disabled: this.host.toolState.export?.disabled,
				children: this.formats.map((e) => ({
					id: e,
					label: e.toUpperCase(),
					action: () => void this.run("export", "contextMenu", e)
				}))
			},
			...e.type === "bar" ? [{
				id: "copy-value",
				label: `Copy ${e.value}`,
				action: () => void navigator.clipboard?.writeText(String(e.value))
			}] : []
		];
	}
	open(e, t) {
		this.menu = e, this.opener = t, this.host.requestUpdate(), document.addEventListener("pointerdown", this.outside, !0), this.host.emit("context-menu-open", { target: e.target }), this.host.updateComplete.then(() => this.host.renderRoot.querySelector(".war-menu [role^=menuitem]")?.focus());
	}
	outside = (e) => {
		e.composedPath().some((e) => e.classList?.contains("war-menu")) || this.close(!1);
	};
	close(e = !0) {
		(this.menu || this.help) && (this.menu = void 0, this.help = !1, document.removeEventListener("pointerdown", this.outside, !0), this.host.requestUpdate(), this.host.emit("context-menu-close", {}), e && this.opener?.focus());
	}
	targetOf(e) {
		for (let t of e) {
			let e = t;
			if (e === this.host) break;
			let n = e.getAttribute?.("part") ?? "";
			if (n.split(" ").includes("bar")) return this.host.describeBar(e.getAttribute("data-id") ?? "") ?? { type: "background" };
			if (n === "tick") return { type: "axis" };
			if (n.includes("legend")) return { type: "legend" };
		}
		return { type: "background" };
	}
	context(e, t, n) {
		let r = this.host.contextMenu;
		if (!r || r !== !0 && r.enabled === !1) return !1;
		let i = this.targetOf(n), a = r === !0 ? void 0 : r.items, o = typeof a == "function" ? a(i) : a ?? this.defaultItems(i), s = this.host.getBoundingClientRect();
		return this.open({
			x: e - s.left,
			y: t - s.top,
			items: o,
			target: i,
			title: i.type === "bar" ? `${i.category} · ${i.series} · ${i.value}` : "",
			from: "context"
		}, n[0]), !0;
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
		let t = e.target, n = [...t.closest("[role=menu]").querySelectorAll(":scope > [role^=menuitem]")], r = n.indexOf(t);
		if (e.key === "ArrowDown") n[(r + 1) % n.length]?.focus();
		else if (e.key === "ArrowUp") n[(r - 1 + n.length) % n.length]?.focus();
		else if (e.key === "ArrowRight" && t.ariaHasPopup) t.click();
		else if (e.key === "Escape" || e.key === "ArrowLeft") this.close();
		else return;
		e.preventDefault(), e.stopPropagation();
	}
	list(n) {
		return e`${n.map((n) => e`<button
            type="button"
            role=${n.checked === void 0 ? "menuitem" : "menuitemcheckbox"}
            tabindex="-1"
            data-item=${n.id}
            aria-checked=${n.checked ?? t}
            aria-haspopup=${n.children ? "true" : t}
            aria-expanded=${n.children ? this.menu?.open === n.id : t}
            ?disabled=${n.disabled}
            @pointerenter=${() => {
			n.children && this.menu && (this.menu.open = n.id, this.host.requestUpdate());
		}}
            @click=${() => {
			let e = this.menu;
			n.children ? (e.open = n.id, this.host.requestUpdate(), this.host.updateComplete.then(() => this.host.renderRoot.querySelector(".submenu [role^=menuitem]")?.focus())) : (this.close(), n.action?.(e.target), this.host.emit("context-menu-action", {
				id: n.id,
				target: e.target
			}));
		}}
          >
            <span aria-hidden="true"
              >${n.checked ? "✓" : n.icon ?? ""}</span
            >
            <span>${n.label}</span>
            <kbd>${n.shortcut ?? (n.children ? "▸" : "")}</kbd>
          </button>
          ${n.children && this.menu?.open === n.id ? e`<div class="submenu" role="menu" aria-label=${n.label}>
                  ${this.list(n.children)}
                </div>` : t}`)}`;
	}
	overlay() {
		let n = this.menu, r = this.options.shortcuts;
		return e`${n ? e`<div
            part="context-menu"
            class="war-menu"
            role="menu"
            aria-label=${n.title || this.word("menu")}
            style="left:${n.x}px;top:${n.y}px"
            @keydown=${(e) => this.menuKey(e)}
          >
            ${n.title ? e`<strong>${n.title}</strong>` : t}
            ${this.list(n.items)}
          </div>` : t}
    ${this.help && r ? e`<dl class="war-menu help" aria-label=${this.word("shortcuts")}>
            ${Object.entries({
			...s,
			...r === !0 ? {} : r.map
		}).map(([t, n]) => e`<dt><kbd>${n}</kbd></dt>
                  <dd>${this.label({ id: t })}</dd>`)}
          </dl>` : t}`;
	}
	destroy() {
		clearTimeout(this.press), document.removeEventListener("pointerdown", this.outside, !0);
	}
};
export { c as ToolbarController };
