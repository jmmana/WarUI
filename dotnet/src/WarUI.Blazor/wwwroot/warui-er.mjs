// ../gemini-lote3/packages/core/dist/diagram/er.js
var e = [
	"one",
	"many",
	"zero-one",
	"zero-many",
	"one-many"
], t = [
	"INTEGER",
	"BIGINT",
	"SMALLINT",
	"SERIAL",
	"UUID",
	"VARCHAR(255)",
	"TEXT",
	"BOOLEAN",
	"DATE",
	"TIMESTAMP",
	"NUMERIC(10,2)",
	"JSON"
], n = "er-table";
function r(e) {
	let t = e.data?.columns;
	return Array.isArray(t) ? t : [];
}
function i(e) {
	return 32 + Math.max(1, e) * 26 + 6;
}
function a(e, t) {
	return e.flatMap((e, n) => {
		let r = 32 + n * 26 + 13;
		return [{
			id: `${e.id}:l`,
			x: 0,
			y: r,
			direction: "bidirectional"
		}, {
			id: `${e.id}:r`,
			x: t,
			y: r,
			direction: "bidirectional"
		}];
	});
}
function o(e) {
	let t = Math.max(200, e.width ?? 200);
	return {
		id: e.id,
		type: n,
		x: e.x,
		y: e.y,
		width: t,
		height: i(e.columns.length),
		ports: a(e.columns, t),
		data: {
			label: e.name,
			columns: e.columns.map((e) => ({ ...e }))
		}
	};
}
function s(e) {
	let t = r(e), n = Math.max(200, e.width);
	return {
		...e,
		width: n,
		height: i(t.length),
		ports: a(t, n)
	};
}
function c(t, n) {
	let r = t.data?.[n === "source" ? "sourceCard" : "targetCard"];
	return e.includes(r) ? r : n === "source" ? "one" : "many";
}
var l = {
	one: "er-one",
	many: "crows-foot",
	"zero-one": "er-zero-one",
	"zero-many": "er-zero-many",
	"one-many": "er-one-many"
};
function u(e, t) {
	let n = { ...e.data };
	t.sourceCard && (n.sourceCard = t.sourceCard), t.targetCard && (n.targetCard = t.targetCard), t.label !== void 0 && (n.label = t.label), t.identifying !== void 0 && (n.identifying = t.identifying), n.er = !0;
	let r = {
		...e,
		data: n
	}, i = c(r, "source"), a = c(r, "target");
	r.sourceDecorator = {
		shape: l[i],
		size: 12
	}, r.targetDecorator = {
		shape: l[a],
		size: 12
	}, t.routing && (r.type = t.routing), r.style = {
		...e.style,
		dash: n.identifying === !1 ? "dashed" : "solid"
	};
	let o = typeof n.label == "string" ? n.label : "";
	return r.labels = o ? [{
		text: o,
		position: .5
	}] : [], r;
}
function d(e, t, n, r = {}) {
	return u({
		id: e,
		type: "orthogonal",
		source: t,
		target: n
	}, {
		sourceCard: "one",
		targetCard: "many",
		...r
	});
}
function f(e, t, n, r = {}, i) {
	return !r.allowSelfReference && t.nodeId === n.nodeId ? "A table cannot reference itself." : t.nodeId === n.nodeId && t.portId === n.portId ? "A column cannot reference itself." : e.some((e) => e.id !== i && (e.source.nodeId === t.nodeId && e.source.portId === t.portId && e.target.nodeId === n.nodeId && e.target.portId === n.portId || e.source.nodeId === n.nodeId && e.source.portId === n.portId && e.target.nodeId === t.nodeId && e.target.portId === t.portId)) ? "That relationship already exists." : void 0;
}
function p(e, t) {
	let n = e.ports?.find((e) => e.id === t);
	return n ? {
		x: e.x + n.x,
		y: e.y + n.y
	} : {
		x: e.x + e.width / 2,
		y: e.y + e.height / 2
	};
}
function m(e, t, n = {
	x: 120,
	y: 48
}) {
	let r = /* @__PURE__ */ new Map();
	for (let t of e) r.set(t.id, 0);
	for (let n = 0; n < e.length; n += 1) {
		let n = !1;
		for (let i of t) {
			if (i.source.nodeId === i.target.nodeId) continue;
			let t = (r.get(i.source.nodeId) ?? 0) + 1;
			t > (r.get(i.target.nodeId) ?? 0) && t <= e.length && (r.set(i.target.nodeId, t), n = !0);
		}
		if (!n) break;
	}
	let i = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = r.get(t.id) ?? 0;
		i.set(e, [...i.get(e) ?? [], t]);
	}
	let a = /* @__PURE__ */ new Map(), o = 0;
	for (let e of [...i.keys()].sort((e, t) => e - t)) {
		let t = i.get(e), r = 0;
		for (let e of t) a.set(e.id, {
			x: o,
			y: r
		}), r += e.height + n.y;
		o += Math.max(...t.map((e) => e.width)) + n.x;
	}
	return a;
}
function h(e) {
	let t = e.data?.label;
	return typeof t == "string" ? t : e.id;
}
function g(e) {
	return /^[A-Za-z_][A-Za-z0-9_]*$/.test(e) ? e : `"${e.replace(/"/g, "\"\"")}"`;
}
function _(e, t) {
	let i = e.filter((e) => e.type === n), a = new Map(i.map((e) => [e.id, e])), o = (e, t) => {
		let n = a.get(e), i = t?.replace(/:[lr]$/, "");
		return n ? r(n).find((e) => e.id === i)?.name : void 0;
	};
	return i.map((e) => {
		let n = r(e), i = n.map((e) => `  ${g(e.name)} ${e.type}${e.nullable === !1 || e.pk ? " NOT NULL" : ""}${e.unique && !e.pk ? " UNIQUE" : ""}`), s = n.filter((e) => e.pk).map((e) => g(e.name));
		s.length && i.push(`  PRIMARY KEY (${s.join(", ")})`);
		for (let n of t) {
			let t = /many/.test(c(n, "source")), r = /many/.test(c(n, "target")), s = t && !r ? n.source : n.target, l = s === n.source ? n.target : n.source;
			if (s.nodeId !== e.id) continue;
			let u = o(s.nodeId, s.portId), d = o(l.nodeId, l.portId), f = a.get(l.nodeId);
			u && d && f && i.push(`  FOREIGN KEY (${g(u)}) REFERENCES ${g(h(f))} (${g(d)})`);
		}
		return `CREATE TABLE ${g(h(e))} (\n${i.join(",\n")}\n);`;
	}).join("\n\n");
}
export { d as a, r as c, m as d, s as f, u as i, p as l, n, o, f as p, t as r, c as s, e as t, _ as u };
