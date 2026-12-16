import "./warui-lit.mjs";
import { r as e } from "./warui-lit-html.mjs";
import { t } from "./warui-directive.mjs";
import { t as n } from "./warui-async-directive.mjs";
// packages/components/dist/components/tree-grid/features/renderers.js
var r = class {
	grid;
	pool = /* @__PURE__ */ new Map();
	live = /* @__PURE__ */ new Set();
	created = 0;
	recycled = 0;
	constructor(e) {
		this.grid = e;
	}
	get g() {
		return this.grid;
	}
	get mountedCount() {
		return this.live.size;
	}
	get pooledCount() {
		let e = 0;
		for (let t of this.pool.values()) e += t.length;
		return e;
	}
	acquire(e, t) {
		let n = this.pool.get(e)?.pop();
		if (n) return this.recycled++, e.update?.(n.instance, t), this.live.add(n), n;
		let r = document.createElement("span");
		r.className = "fw-slot";
		let i = {
			renderer: e,
			element: r,
			instance: e.mount(r, t)
		};
		return this.created++, this.live.add(i), i;
	}
	release(e) {
		if (this.live.delete(e)) {
			if (this.g.rendererRecycling) {
				let t = this.pool.get(e.renderer) ?? [];
				if (t.length < (this.g.rendererPoolSize ?? 100)) {
					t.push(e), this.pool.set(e.renderer, t);
					return;
				}
			}
			e.renderer.unmount(e.instance, e.element), e.element.remove();
		}
	}
	dispose() {
		for (let e of [...this.live]) this.live.delete(e), e.renderer.unmount(e.instance, e.element), e.element.remove();
		for (let e of this.pool.values()) for (let t of e) t.renderer.unmount(t.instance, t.element), t.element.remove();
		this.pool.clear();
	}
	slot(e, t) {
		return i(this, e, t);
	}
}, i = t(class extends n {
	entry;
	host;
	renderer;
	render(...t) {
		return e;
	}
	update(e, [t, n, r]) {
		return this.host = t, this.renderer = n, this.entry ? n.update?.(this.entry.instance, r) : this.entry = t.acquire(n, r), this.entry.element;
	}
	disconnected() {
		this.entry && this.host && this.host.release(this.entry), this.entry = void 0;
	}
	reconnected() {
		this.renderer;
	}
}), a = /* @__PURE__ */ new WeakMap();
function o(e) {
	let t = a.get(e);
	return t || (t = new r(e), a.set(e, t)), t;
}
export { r as TreeRenderers, o as get };
