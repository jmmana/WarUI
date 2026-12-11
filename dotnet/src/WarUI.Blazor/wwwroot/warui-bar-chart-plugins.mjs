// packages/components/dist/components/bar-chart/bar-chart-plugins.js
function e(e) {
	let t = [...e].sort((e, t) => (e.priority ?? 0) - (t.priority ?? 0)), n = [], r = /* @__PURE__ */ new Set(), i = !1, a = (e) => {
		if (!n.includes(e)) {
			if (r.has(e.id)) i = !0;
			else {
				r.add(e.id);
				for (let n of e.dependencies ?? []) {
					let e = t.find((e) => e.id === n);
					e && a(e);
				}
				r.delete(e.id), n.push(e);
			}
		}
	};
	return t.forEach(a), i && console.warn("war-bar-chart: plugin dependency cycle"), i ? e : n;
}
var t = class {
	installed = /* @__PURE__ */ new Map();
	health = /* @__PURE__ */ new Map();
	nodes = [];
	getHealth() {
		return [...this.health.values()].map((e) => ({ ...e }));
	}
	run(t, n, r, i) {
		for (let e of this.nodes.splice(0)) e.remove();
		for (let [e, r] of this.installed) t.some((t) => t.id === e) || (r.destroy?.(n(r)), this.installed.delete(e));
		for (let a of e(t)) {
			let e = this.health.get(a.id) ?? {
				id: a.id,
				failures: 0,
				disabled: !1
			};
			this.health.set(a.id, e);
			let o = a.dependencies?.find((e) => !t.some((t) => t.id === e));
			if (o) e.disabled = !0, e.reason = `needs plugin "${o}"`;
			else if (!e.disabled || e.reason?.startsWith("needs")) {
				e.disabled = !1;
				try {
					let e = n(a);
					if (this.installed.has(a.id) || (a.install?.(e), this.installed.set(a.id, a)), a.beforeDraw?.(e) === !1) continue;
					for (let t of a.draw?.(e) ?? []) r?.append(t), this.nodes.push(t);
					a.afterDraw?.(e);
				} catch (t) {
					if (i.throw) throw t;
					e.failures += 1, e.reason = String(t), e.disabled = e.failures >= (i.maxFailures ?? 3), i.onError(a.id, String(t));
				}
			}
		}
	}
};
export { t as PluginRunner };
