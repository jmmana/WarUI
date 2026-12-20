import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r } from "./warui-dev-warn.mjs";
import { r as i } from "./warui-tree-shortcuts.mjs";
// packages/components/dist/components/tree-grid/features/toolbar/toolbar-types.js
var a = [
	"quickFilter",
	"expandAll",
	"collapseAll",
	"density",
	"export"
], o = e`
    .toolbar {
      display: flex;
      flex-wrap: nowrap;
      gap: 0.25rem;
      align-items: center;
      padding: 0.25rem;
      position: relative;
      overflow: hidden;
      border-block-end: 1px solid var(--_border);
    }
    .tb-btn,
    .tb-more {
      min-block-size: 24px;
      background: transparent;
      border: 1px solid var(--_border);
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    .tb-btn[aria-pressed='true'] {
      outline: 2px solid var(--_focus, currentColor);
    }
    .tb-btn[aria-disabled='true'] {
      opacity: 0.5;
      cursor: default;
    }
    .tb-menu {
      position: absolute;
      inset-inline-end: 0;
      inset-block-start: 100%;
      z-index: 15;
      display: grid;
      padding: 0.25rem;
      background: var(--_surface);
      border: 1px solid var(--_border);
    }
`, s = class {
	grid;
	moreOpen = !1;
	visible = 1e400;
	focusIndex = 0;
	offs = [];
	measuring = !1;
	constructor(e) {
		this.grid = e;
	}
	get g() {
		return this.grid;
	}
	get config() {
		let e = this.g.toolbar;
		if (e) return typeof e == "object" ? e : {};
	}
	get position() {
		return this.config?.position ?? "top";
	}
	items() {
		let e = this.config;
		if (!e) return [];
		let t = [...e.items ?? [...a], ...this.grid.pluginHost.toolbarItems], n = [];
		for (let e of t) {
			let t = typeof e == "string" ? this.builtIn(e) : e;
			t ? t.command && !this.grid.commandRegistry.get(t.command) ? r("war-tree-grid", `toolbar item "${t.id}" is hidden: command "${t.command}" is missing`, !0) : n.push(t) : r("war-tree-grid", `unknown toolbar item "${typeof e == "string" ? e : e.id}"`, !0);
		}
		return n;
	}
	builtIn(e) {
		switch (e) {
			case "quickFilter": return {
				id: e,
				type: "search",
				label: "Quick filter",
				command: "tree.quickFilter"
			};
			case "expandAll": return {
				id: e,
				label: "Expand all",
				command: "tree.expandAll"
			};
			case "collapseAll": return {
				id: e,
				label: "Collapse all",
				command: "tree.collapseAll"
			};
			case "density": return {
				id: e,
				type: "toggle",
				label: "Density",
				command: "tree.density",
				pressed: () => !!this.grid.intl.density() && this.grid.intl.density() !== "compact"
			};
			case "export": return {
				id: e,
				label: "Export",
				command: "tree.export"
			};
			default: return;
		}
	}
	sync(e) {
		e.has("toolbar") && (this.visible = 1e400, this.moreOpen = !1);
	}
	afterUpdate() {
		let e = this.config;
		if (!e || e.overflow === "none") return;
		let t = this.bar();
		if (!t) return;
		let n = typeof e.overflow == "object" ? e.overflow.maxVisible : void 0, r = this.items().length;
		if (n !== void 0) {
			this.visible !== n && (this.visible = n, this.grid.requestUpdate());
			return;
		}
		if (this.measuring || !t.clientWidth) return;
		this.measuring = !0;
		let i = 0, a = 0, o = [...t.querySelectorAll("[data-tb-item]")];
		for (let e of o) {
			if (i += e.offsetWidth, i + 48 > t.clientWidth && a < r) break;
			a++;
		}
		let s = a >= r ? 1e400 : Math.max(1, a);
		this.measuring = !1, s !== this.visible && o.length && (this.visible = s, this.grid.requestUpdate());
	}
	dispose() {
		for (let e of this.offs) e();
		this.offs = [];
	}
	bar() {
		return this.grid.renderRoot?.querySelector(".toolbar") ?? null;
	}
	buttons() {
		let e = this.bar();
		return e ? [...e.querySelectorAll("[data-tb-focus]")] : [];
	}
	run(e) {
		e.command && (this.grid.commandRegistry.execute(e.command, {}).catch(() => void 0), this.moreOpen = !1, this.grid.requestUpdate());
	}
	shortcutAria(e) {
		let t = e.command ? this.grid.commandRegistry.get(e.command)?.shortcut : void 0;
		return t ? i(t) : void 0;
	}
	enabled(e) {
		return !e.command || this.grid.commandRegistry.canExecute(e.command);
	}
	onKey = (e) => {
		let t = this.buttons();
		if (!t.length) return;
		let n = t.indexOf(e.target), r = -1, i = this.grid.layoutDirection === "rtl";
		if (e.key === (i ? "ArrowLeft" : "ArrowRight")) r = (n + 1) % t.length;
		else if (e.key === (i ? "ArrowRight" : "ArrowLeft")) r = (n - 1 + t.length) % t.length;
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = t.length - 1;
		else if (e.key === "Escape" && this.moreOpen) {
			this.moreOpen = !1, this.grid.requestUpdate(), this.grid.updateComplete.then(() => this.grid.renderRoot?.querySelector(".tb-more")?.focus()), e.preventDefault();
			return;
		} else return;
		e.preventDefault(), this.focusIndex = r, t[r]?.focus(), this.grid.requestUpdate();
	};
	renderItem(e, r, i) {
		let a = this.grid.api, o = !this.enabled(e), s = r ? "-1" : i === this.focusIndex ? "0" : "-1";
		if (e.render) {
			let n = e.render(a);
			return t`<span class="tb-custom" data-tb-item=${e.id}
        >${n}</span
      >`;
		}
		if (e.type === "search") return t`<input
        class="tb-search"
        type="search"
        data-tb-item=${e.id}
        data-tb-focus
        tabindex=${s}
        aria-label=${e.label ?? "Search"}
        .value=${this.grid.quickSearch ?? ""}
        @input=${(e) => {
			this.grid.quickSearch = e.target.value;
		}}
      />`;
		let c = e.type === "toggle";
		return t`<button
      type="button"
      class="tb-btn"
      data-tb-item=${e.id}
      data-tb-focus
      role=${r ? "menuitem" : n}
      tabindex=${s}
      aria-disabled=${o ? "true" : n}
      aria-keyshortcuts=${this.shortcutAria(e) ?? n}
      aria-pressed=${c ? String(e.pressed?.(a) ?? !1) : n}
      @click=${() => {
			o || this.run(e);
		}}
    >
      ${e.icon ? t`<span aria-hidden="true">${e.icon}</span>` : n}${e.label ?? e.id}
    </button>`;
	}
	render(e) {
		if (!this.config || this.position !== e) return n;
		if (this.g.toolbarRender) return t`<div class="toolbar toolbar-custom">
        ${this.g.toolbarRender(this.grid.api)}
      </div>`;
		let r = this.items();
		if (!r.length) return n;
		let i = Math.min(this.visible, r.length), a = r.slice(0, i), o = r.slice(i);
		return t`<div
      class="toolbar"
      role="toolbar"
      aria-label=${this.config.ariaLabel ?? "Tree grid toolbar"}
      aria-orientation="horizontal"
      @keydown=${this.onKey}
    >
      ${a.map((e, t) => this.renderItem(e, !1, t))}
      ${o.length ? t`<button
                type="button"
                class="tb-more"
                data-tb-focus
                tabindex=${a.length === this.focusIndex ? "0" : "-1"}
                aria-haspopup="menu"
                aria-expanded=${String(this.moreOpen)}
                @click=${() => {
			this.moreOpen = !this.moreOpen, this.grid.requestUpdate();
		}}
              >
                More
              </button>
              ${this.moreOpen ? t`<div class="tb-menu" role="menu">
                      ${o.map((e, t) => this.renderItem(e, !0, a.length + 1 + t))}
                    </div>` : n}` : n}
    </div>`;
	}
}, c = /* @__PURE__ */ new WeakMap();
function l(e) {
	let t = c.get(e);
	return t || (t = new s(e), c.set(e, t)), t;
}
function u(e, t) {
	return l(e).render(t);
}
export { a as TREE_TOOLBAR_BUILTINS, s as TreeToolbar, l as get, u as render, o as styles };
