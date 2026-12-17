import { t as e } from "./warui-local-data.mjs";
import { r as t, t as n } from "./warui-create-grid.mjs";
// ../gemini-lote3/packages/core/dist/grid/validation-rules.js
var r = [
	"required",
	"min",
	"max",
	"minLength",
	"maxLength",
	"pattern",
	"email",
	"integer",
	"oneOf"
], i = {
	en: {
		required: "{field} is required",
		min: "{field} must be at least {min}",
		max: "{field} must be at most {max}",
		minLength: "{field} must be at least {min} characters",
		maxLength: "{field} must be at most {max} characters",
		pattern: "{field} has an invalid format",
		email: "{field} must be a valid email address",
		integer: "{field} must be a whole number",
		oneOf: "{field} must be one of: {values}"
	},
	es: {
		required: "{field} es obligatorio",
		min: "{field} debe ser como mínimo {min}",
		max: "{field} debe ser como máximo {max}",
		minLength: "{field} debe tener al menos {min} caracteres",
		maxLength: "{field} debe tener como máximo {max} caracteres",
		pattern: "{field} tiene un formato no válido",
		email: "{field} debe ser un correo electrónico válido",
		integer: "{field} debe ser un número entero",
		oneOf: "{field} debe ser uno de estos valores: {values}"
	},
	de: {
		required: "{field} ist erforderlich",
		min: "{field} muss mindestens {min} sein",
		max: "{field} darf höchstens {max} sein",
		minLength: "{field} muss mindestens {min} Zeichen lang sein",
		maxLength: "{field} darf höchstens {max} Zeichen lang sein",
		pattern: "{field} hat ein ungültiges Format",
		email: "{field} muss eine gültige E-Mail-Adresse sein",
		integer: "{field} muss eine ganze Zahl sein",
		oneOf: "{field} muss einer von diesen Werten sein: {values}"
	},
	ar: {
		required: "{field} مطلوب",
		min: "يجب أن يكون {field} {min} على الأقل",
		max: "يجب ألا يتجاوز {field} {max}",
		minLength: "يجب أن يحتوي {field} على {min} أحرف على الأقل",
		maxLength: "يجب ألا يتجاوز {field} {max} حرفًا",
		pattern: "تنسيق {field} غير صالح",
		email: "يجب أن يكون {field} عنوان بريد إلكتروني صالحًا",
		integer: "يجب أن يكون {field} عددًا صحيحًا",
		oneOf: "يجب أن يكون {field} واحدًا من: {values}"
	}
};
function a(e, t, n, r) {
	let a = r.locale.split(/[-_]/)[0]?.toLowerCase() ?? "en", o = Object.hasOwn(i, a) ? i[a] : i.en;
	return (r.override ?? (r.messages && Object.hasOwn(r.messages, e) ? r.messages[e] : void 0) ?? (o && Object.hasOwn(o, e) ? o[e] : void 0) ?? i.en?.[e] ?? n).replace(/\{([\w-]+)\}/g, (e, n) => Object.hasOwn(t, n) ? String(t[n]) : e);
}
var o = (e) => e == null || e === "";
function s(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
	if (typeof e == "string" && e.trim()) {
		let t = Number(e);
		return Number.isFinite(t) ? t : void 0;
	}
}
var c = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, l = (e) => typeof e == "string" ? e : typeof e == "number" || typeof e == "boolean" || typeof e == "bigint" ? String(e) : JSON.stringify(e) ?? "";
function u(e, t = "rule") {
	let i = e?.rule;
	if (typeof i != "string" || !r.includes(i)) throw new n(`${t}.rule`, "unknown rule");
	let a = (e, t, n = {}) => () => ({
		key: e,
		message: "",
		params: {
			field: t,
			...n
		}
	}), u = (e) => {
		if (typeof e.value != "number" || !Number.isFinite(e.value)) throw new n(`${t}.value`, "expected a finite number");
		return e.value;
	};
	switch (e.rule) {
		case "required": {
			let t = e.trim === !0;
			return (e, { field: n }) => o(e) || t && typeof e == "string" && !e.trim() ? a("required", n)() : null;
		}
		case "min": {
			let t = u(e);
			return (e, { field: n }) => {
				if (o(e)) return null;
				let r = s(e);
				return r === void 0 || r < t ? a("min", n, { min: t })() : null;
			};
		}
		case "max": {
			let t = u(e);
			return (e, { field: n }) => {
				if (o(e)) return null;
				let r = s(e);
				return r === void 0 || r > t ? a("max", n, { max: t })() : null;
			};
		}
		case "minLength": {
			let t = u(e);
			return (e, { field: n }) => !o(e) && Array.from(l(e)).length < t ? a("minLength", n, { min: t })() : null;
		}
		case "maxLength": {
			let t = u(e);
			return (e, { field: n }) => !o(e) && Array.from(l(e)).length > t ? a("maxLength", n, { max: t })() : null;
		}
		case "pattern": {
			let r;
			try {
				let t = e.pattern, n = (e.flags ?? (t instanceof RegExp ? t.flags : "")).replace(/[gy]/g, "");
				r = new RegExp(t instanceof RegExp ? t.source : t, n);
			} catch {
				throw new n(`${t}.pattern`, "invalid regular expression");
			}
			return (e, { field: t }) => !o(e) && !r.test(l(e)) ? a("pattern", t)() : null;
		}
		case "email": return (e, { field: t }) => !o(e) && !c.test(l(e).trim()) ? a("email", t)() : null;
		case "integer": return (e, { field: t }) => {
			if (o(e)) return null;
			let n = s(e);
			return n === void 0 || !Number.isInteger(n) ? a("integer", t)() : null;
		};
		case "oneOf": {
			let r = e.values;
			if (!Array.isArray(r) || r.length === 0) throw new n(`${t}.values`, "expected a non-empty array");
			let i = e.ignoreCase === !0, s = (e) => i ? String(e).toLowerCase() : String(e), c = new Set(r.map(s)), l = r.join(", ");
			return (e, { field: t }) => !o(e) && !c.has(s(e)) ? a("oneOf", t, { values: l })() : null;
		}
	}
}
// ../gemini-lote3/packages/core/dist/grid/element-validation.js
var d = (e, t = "") => `${e}\u0000${t}`;
function f(e, n) {
	let r = {};
	for (let [t, i] of Object.entries(e.rules ?? {})) r[t] = i.map((e) => {
		let r = u(e);
		return (i, { row: o, rowId: s }) => {
			let c = n.header(t), l = r(i, {
				row: o,
				rowId: s,
				field: c
			});
			return l && a(l.key, {
				field: c,
				...l.params
			}, l.message, {
				locale: n.locale(),
				override: e.message
			});
		};
	});
	for (let [t, n] of Object.entries(e.validators ?? {})) r[t] = [...r[t] ?? [], ...n];
	let i = t({
		validators: r,
		...e.rowValidators && { rowValidators: e.rowValidators },
		policy: "block"
	}), o = t({
		validators: e.warnings ?? {},
		policy: "warn"
	}), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), p = () => {
		let e = /* @__PURE__ */ new Map(), t = (t, n) => e.set(d(t.rowId, t.columnId), {
			...t,
			severity: n
		});
		for (let e of o.getValidationErrors()) t(e, "warning");
		for (let e of i.getValidationErrors()) t(e, "error");
		for (let t of [
			c,
			l,
			s
		]) for (let [n, r] of t) e.set(n, r);
		return [...e.values()];
	}, m = () => {
		let t = p();
		e.onChange?.(t), n.changed(t), n.redraw();
	}, h = (t) => {
		c.clear();
		for (let n of e.gridValidators ?? []) for (let e of n(t)) c.set(d(e.rowId, e.columnId), {
			...e,
			severity: "error"
		});
	}, g = async () => {
		let e = n.rows();
		return await i.validate(e), await o.validate(e), h(e), l.clear(), m(), p();
	}, _ = /* @__PURE__ */ new Map(), v = (e) => e instanceof Error && e.message ? `Validator failed: ${e.message}` : "Validator failed", y = (t, i, a, o, s = new AbortController().signal) => {
		let c = n.rows().find((e) => e.id === t)?.row ?? o, l = [...(r[i] ?? []).map((e) => () => e(a, {
			rowId: t,
			columnId: i,
			row: c,
			signal: s
		})), ...(e.rowValidators ?? []).map((e) => () => e(o, {
			rowId: t,
			signal: s
		}))], u = (e) => {
			for (let t = e; t < l.length; t++) {
				let e;
				try {
					e = l[t]();
				} catch (e) {
					return v(e);
				}
				if (e instanceof Promise) return e.then((e) => e || u(t + 1), v);
				if (e) return e;
			}
		};
		return u(0);
	}, b = (e, t, r, i) => {
		let a = d(e, t);
		_.get(a)?.abort();
		let o = new AbortController();
		_.set(a, o);
		let c = n.rows().find((t) => t.id === e)?.row;
		if (!c) return i();
		let u = (n) => {
			if (!o.signal.aborted) {
				if (f.delete(a), s.delete(a), l.delete(a), !n) return i();
				l.set(a, {
					rowId: e,
					columnId: t,
					message: n,
					severity: "error"
				}), m();
			}
		}, p = {
			...c,
			[n.field(t)]: r
		}, h = y(e, t, r, p, o.signal);
		if (!(h instanceof Promise)) return u(h);
		f.add(a), n.redraw(), h.then(u);
	}, x = async (t, r, a) => {
		let c = d(t, r);
		if (s.delete(c), l.delete(c), e.trigger === "manual") return m();
		let u = n.rows().find((e) => e.id === t)?.row;
		if (!u) return;
		f.add(c), n.redraw();
		let [p] = await Promise.all([i.validateCell(t, r, a, u), o.validateCell(t, r, a, u)]);
		p.superseded || (f.delete(c), h(n.rows()), m());
	}, S = {
		getIssues: p,
		isPending: (e, t) => f.has(d(e, t)),
		validate: g,
		async save(t) {
			l.clear(), s.clear();
			let r = await g(), i = r.filter((e) => e.severity === "error"), a = e.savePolicy ?? "block";
			if (i.length && a === "block" || r.length && a === "warn" && !await e.confirmSave?.(r)) return {
				saved: !1,
				issues: r
			};
			let o = await t(n.rows().map((e) => e.row));
			return o?.errors?.length ? (S.setServerErrors(o.errors), {
				saved: !1,
				issues: p()
			}) : {
				saved: !0,
				issues: r
			};
		},
		setServerErrors(e) {
			s.clear();
			for (let t of e) s.set(d(t.rowId, t.columnId), {
				...t,
				severity: "error"
			});
			m();
		},
		clear() {
			for (let e of p()) i.removeRow(e.rowId), o.removeRow(e.rowId);
			s.clear(), c.clear(), l.clear(), m();
		}
	};
	return {
		api: S,
		blocks: (e.invalidEdit ?? "block") === "block" && e.trigger !== "manual",
		gate: b,
		check: y,
		edited: x,
		validate: g,
		issueOf(e, t) {
			let n = p().filter((t) => t.rowId === e);
			return n.find((e) => e.columnId === t) ?? n.find((e) => e.columnId === void 0);
		}
	};
}
function p(t, n, r, i) {
	let a = t.ownerDocument.createElement("span");
	a.textContent = e(n);
	let o = t.ownerDocument.createElement("span");
	o.className = "wg-sr-only", o.textContent = ` ${r.severity === "error" ? i.validationError : i.validationWarning}: ${r.message}`, t.title = r.message, t.append(a, o);
}
export { f as createElementValidation, p as drawIssue };
