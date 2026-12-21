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
		for (let a of e(t)) this.handleOnePlugin(a, t, n, r, i);
	}
	handleOnePlugin(e, t, n, r, i) {
		let a = this.health.get(e.id) ?? {
			id: e.id,
			failures: 0,
			disabled: !1
		};
		this.health.set(e.id, a);
		let o = e.dependencies?.find((e) => !t.some((t) => t.id === e));
		if (o) a.disabled = !0, a.reason = `needs plugin "${o}"`;
		else if (!a.disabled || a.reason?.startsWith("needs")) {
			a.disabled = !1;
			try {
				let t = n(e);
				if (this.installed.has(e.id) || (e.install?.(t), this.installed.set(e.id, e)), e.beforeDraw?.(t) === !1) return;
				for (let n of e.draw?.(t) ?? []) r?.append(n), this.nodes.push(n);
				e.afterDraw?.(t);
			} catch (t) {
				if (i.throw) throw t;
				a.failures += 1, a.reason = String(t), a.disabled = a.failures >= (i.maxFailures ?? 3), i.onError(e.id, String(t));
			}
		}
	}
};
export { t as PluginRunner };
