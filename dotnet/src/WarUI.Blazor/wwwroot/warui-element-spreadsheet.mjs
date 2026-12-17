import { t as e } from "./warui-clipboard-paste.mjs";
import { t } from "./warui-local-data.mjs";
import { t as n } from "./warui-spreadsheet-formulas.mjs";
// ../gemini-lote3/packages/core/dist/grid/clipboard-copy.js
function r(e) {
	return /[\t\r\n"]/u.test(e) ? `"${e.replaceAll("\"", "\"\"")}"` : e;
}
function i(e) {
	return e == null ? "" : e instanceof Date ? Number.isNaN(e.getTime()) ? "" : e.toISOString() : typeof e == "number" ? Number.isFinite(e) ? String(e) : "" : t(e);
}
// ../gemini-lote3/packages/core/dist/grid/series-detection.js
var a = [
	"number",
	"date",
	"weekday",
	"month",
	"text"
], o = 864e5, s = (e, t) => (e % t + t) % t, c = (e, t) => Math.abs(e - t) <= 1e-9 * Math.max(1, Math.abs(t)), l = (e) => {
	let t = String(e);
	if (/e/i.test(t)) return 12;
	let n = t.indexOf(".");
	return n < 0 ? 0 : t.length - n - 1;
};
function u(e) {
	if (e.length < 2) return;
	let t = [];
	for (let n of e) {
		if (typeof n != "number" || !Number.isFinite(n)) return;
		t.push(n);
	}
	let n = t[1] - t[0];
	for (let e = 1; e < t.length; e++) if (!c(t[e] - t[e - 1], n)) return;
	let r = Math.min(12, Math.max(...t.map(l))), i = t[t.length - 1];
	return {
		type: "number",
		description: "number series",
		at: (e) => Number((i + n * e).toFixed(r))
	};
}
function d(e) {
	if (e instanceof Date) {
		let t = e.getTime();
		return Number.isNaN(t) ? void 0 : t;
	}
	if (typeof e != "string") return;
	let t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
	if (!t) return;
	let n = Number(t[2]), r = Number(t[3]), i = Date.UTC(Number(t[1]), n - 1, r), a = new Date(i);
	return a.getUTCMonth() === n - 1 && a.getUTCDate() === r ? i : void 0;
}
var f = (e) => {
	let t = new Date(e);
	return t.getUTCFullYear() * 12 + t.getUTCMonth();
}, p = (e) => new Date(Date.UTC(Math.floor(e / 12), s(e, 12) + 1, 0)).getUTCDate();
function m(e) {
	if (e.length < 2) return;
	let t = e[0] instanceof Date;
	if (!e.every((e) => e instanceof Date === t)) return;
	let n = [];
	for (let t of e) {
		let e = d(t);
		if (e === void 0) return;
		n.push(e);
	}
	let r = (e) => t ? new Date(e) : new Date(e).toISOString().slice(0, 10), i = n[n.length - 1], a = n.map(f), c = n.map((e) => new Date(e).getUTCDate()), l = a[1] - a[0], u = Math.max(...c), m = s(i, o);
	if (l !== 0 && a.every((e, t) => t === 0 || e - a[t - 1] === l) && c.every((e, t) => e === Math.min(u, p(a[t])))) {
		let e = a[a.length - 1];
		return {
			type: "date",
			description: "monthly date series",
			at: (t) => {
				let n = e + l * t, i = Math.min(u, p(n));
				return r(Date.UTC(Math.floor(n / 12), s(n, 12), i) + m);
			}
		};
	}
	let h = n[1] - n[0];
	if (!n.every((e, t) => t === 0 || e - n[t - 1] === h)) return;
	let g = h !== 0 && h % (7 * o) == 0, _ = h % o === 0;
	return {
		type: "date",
		description: g ? "weekly date series" : _ ? "daily date series" : "date series",
		at: (e) => r(i + h * e)
	};
}
function h(e, t, n) {
	let r = t.toLocaleLowerCase(n);
	if (e.length > 1 && e === e.toLocaleUpperCase(n) && e !== e.toLocaleLowerCase(n)) return t.toLocaleUpperCase(n);
	let i = e.charAt(0);
	return i === i.toLocaleLowerCase(n) ? r : r.charAt(0).toLocaleUpperCase(n) + r.slice(1);
}
function g(e, t, n) {
	let r = [];
	for (let t of e) {
		if (typeof t != "string") return;
		r.push(t);
	}
	if (!r.length) return;
	let i;
	try {
		let e = (e, r, i) => Array.from({ length: r }, (r, a) => new Intl.DateTimeFormat(n, {
			...e,
			timeZone: "UTC"
		}).format(t === "weekday" ? new Date(Date.UTC(2024, 0, i + a)) : new Date(Date.UTC(2024, a, 15))));
		i = t === "weekday" ? [e({ weekday: "long" }, 7, 7), e({ weekday: "short" }, 7, 7)] : [e({ month: "long" }, 12, 1), e({ month: "short" }, 12, 1)];
	} catch {
		return;
	}
	for (let e of i) {
		let i = e.map((e) => e.toLocaleLowerCase(n)), a = r.map((e) => i.indexOf(e.toLocaleLowerCase(n)));
		if (a.some((e) => e < 0)) continue;
		let o = e.length, c = a.length === 1 ? 1 : s(a[1] - a[0], o);
		if (!a.every((e, t) => t === 0 || s(e - a[t - 1], o) === c)) return;
		let l = a[a.length - 1], u = r[r.length - 1];
		return {
			type: t,
			description: `${t} name series`,
			at: (t) => h(u, e[s(l + c * t, o)], n)
		};
	}
}
function _(e) {
	if (e.length < 2) return;
	let t, n = [], r = 0;
	for (let i of e) {
		if (typeof i != "string") return;
		let e = /^([\s\S]*?)(\d+)$/.exec(i);
		if (!e || !e[1] || t !== void 0 && t !== e[1]) return;
		t = e[1];
		let a = e[2];
		a.length > 1 && a.startsWith("0") && (r = a.length), n.push(Number(a));
	}
	let i = n[1] - n[0];
	if (!n.every((e, t) => t === 0 || e - n[t - 1] === i)) return;
	let a = n[n.length - 1], o = t;
	return {
		type: "text",
		description: "text series",
		at: (e) => `${o}${String(a + i * e).padStart(r, "0")}`
	};
}
function v(e, t = {}) {
	if (!e.length) return;
	let n = t.detectors ?? a;
	for (let r of a) {
		if (!n.includes(r)) continue;
		let i = r === "number" ? u(e) : r === "date" ? m(e) : r === "text" ? _(e) : g(e, r, t.locale);
		if (i) return i;
	}
}
// ../gemini-lote3/packages/core/dist/grid/element-spreadsheet.js
function y(e, t) {
	let n = Math.max(t.row - e.bottom, 0), r = Math.max(e.top - t.row, 0), i = Math.max(t.col - e.right, 0), a = Math.max(e.left - t.col, 0);
	return Math.max(n, r) >= Math.max(i, a) ? {
		...e,
		top: e.top - r,
		bottom: e.bottom + n
	} : {
		...e,
		left: e.left - a,
		right: e.right + i
	};
}
function b(e, t) {
	let n = v(e);
	return n ? n.at(t) : e[(t - 1) % e.length];
}
function x(t, a) {
	let { grid: o, frame: s } = a, c = s.ownerDocument, l, u, d = !1, f = c.createElement("div");
	f.className = "wg-range-summary", f.setAttribute("role", "status"), f.hidden = !0, s.append(f);
	let p = c.createElement("div");
	p.className = "wg-sr-only wg-range-live", p.setAttribute("role", "status"), t.announce && s.append(p);
	let m = c.createElement("span");
	m.className = "wg-fill-handle", m.setAttribute("aria-hidden", "true");
	let h, g = () => {
		if (l && u) return {
			top: Math.min(l.row, u.row),
			bottom: Math.max(l.row, u.row),
			left: Math.min(l.col, u.col),
			right: Math.max(l.col, u.col)
		};
	}, _ = () => {
		let e = g();
		if (e) return {
			rowIds: a.rowIds().slice(e.top, e.bottom + 1),
			columnIds: a.columnIds().slice(e.left, e.right + 1)
		};
	}, v = () => {
		let e = g(), n = e && (e.top !== e.bottom || e.left !== e.right);
		for (let r of o.querySelectorAll("[data-row]")) {
			let i = Number(r.dataset.row);
			for (let o of r.querySelectorAll("[data-col]")) {
				let r = Number(o.dataset.col), s = !!n && i >= e.top && i <= e.bottom && r >= e.left && r <= e.right;
				if (o.classList.contains("wg-range") !== s && o.classList.toggle("wg-range", s), t.marquee) {
					let t = (e, t) => o.classList.toggle(`wg-range-edge-${e}`, !!n && t), a = !!e && i >= e.top && i <= e.bottom && r >= e.left && r <= e.right;
					t("top", a && i === e?.top), t("bottom", a && i === e?.bottom), t("start", a && r === e?.left), t("end", a && r === e?.right);
				}
				let c = h?.to, l = !!c && !s && i >= c.top && i <= c.bottom && r >= c.left && r <= c.right;
				o.classList.contains("wg-fill-preview") !== l && o.classList.toggle("wg-fill-preview", l);
				let u = t.fillHandle !== !1 && e?.bottom === i && e.right === r && a.columnIds().slice(e.left, e.right + 1).some(a.editable);
				u && m.parentElement !== o ? o.append(m) : !u && m.parentElement === o && m.remove(), o.classList.contains("wg-fill-corner") !== u && o.classList.toggle("wg-fill-corner", u);
			}
		}
		if (e || m.remove(), t.highlightHeaders) for (let t of s.querySelectorAll(".wg-hcell")) {
			let r = Number(t.dataset.col);
			t.classList.toggle("wg-range-head", !!n && r >= e.left && r <= e.right);
		}
	}, x = () => {
		v();
		let e = _(), n = e ? e.rowIds.length * e.columnIds.length : 0;
		if (!e || n < 2) {
			f.hidden = !0, t.announce && (p.textContent = ""), a.changed(void 0);
			return;
		}
		if (t.announce) {
			let t = (e) => a.columnLabel?.(e) ?? e;
			p.textContent = `${e.rowIds.length} rows, ${e.columnIds.length} columns, ${n} cells: ${t(e.columnIds[0])} to ${t(e.columnIds.at(-1))}`;
		}
		let r = 0, i = 0, o = 1e400, s = -1e400;
		for (let t of e.rowIds) for (let n of e.columnIds) {
			let e = a.value(t, n);
			typeof e == "number" && Number.isFinite(e) && (r += e, i++, o = Math.min(o, e), s = Math.max(s, e));
		}
		let c = {
			...e,
			cells: n,
			sum: i ? r : void 0,
			average: i ? r / i : void 0,
			min: i ? o : void 0,
			max: i ? s : void 0
		};
		f.hidden = t.summary === !1, f.textContent = a.summaryText(c), a.changed(c);
	}, S = () => {
		l && (l = u = void 0, x());
	}, T = (e) => {
		let t = e?.closest?.("[role=gridcell]"), n = t?.closest("[data-row]");
		if (t && n) return {
			row: Number(n.dataset.row),
			col: Number(t.dataset.col)
		};
	}, E = (e) => !!e?.closest?.("input, select, textarea"), D = (e) => {
		if (e.button !== 0 || E(e.target)) return;
		if (e.target === m) {
			let t = g();
			h = {
				from: t,
				to: t
			}, e.preventDefault(), e.stopPropagation(), m.releasePointerCapture?.(e.pointerId);
			return;
		}
		let n = e.target?.closest(".wg-hcell");
		if (n && (e.ctrlKey || e.metaKey) && t.headerSelect !== !1) {
			let t = Number(n.dataset.col), r = a.rowIds().length - 1;
			if (r < 0 || Number.isNaN(t)) return;
			e.preventDefault(), l = e.shiftKey && l ? {
				row: 0,
				col: l.col
			} : {
				row: 0,
				col: t
			}, u = {
				row: r,
				col: t
			}, x();
			return;
		}
		let r = T(e.target);
		r && (e.shiftKey && e.preventDefault(), l = e.shiftKey && l ? l : r, u = r, d = !0, x());
	}, O = (e) => l ? t.axis === "rows" ? {
		row: e.row,
		col: l.col
	} : t.axis === "columns" ? {
		row: l.row,
		col: e.col
	} : e : e, k = (e) => {
		if (!d || !t.autoScroll) return;
		let n = t.autoScroll === !0 ? {} : t.autoScroll, r = n.edge ?? 24, i = n.speed ?? 24, a = o.getBoundingClientRect();
		e.clientY > a.bottom - r ? o.scrollTop += i : e.clientY < a.top + r && (o.scrollTop -= i), e.clientX > a.right - r ? o.scrollLeft += i : e.clientX < a.left + r && (o.scrollLeft -= i);
	}, A = (e) => {
		k(e);
		let t = T(e.target);
		h && t ? (h.to = y(h.from, t), v()) : d && (!t || t.row === u?.row && t.col === u?.col || (c.getSelection()?.removeAllRanges(), u = O(t), x()));
	}, j = (e, t) => {
		let n = a.rowIds(), r = a.columnIds(), o = t.top !== e.top || t.bottom !== e.bottom, s = o ? r.slice(e.left, e.right + 1).map((t) => n.slice(e.top, e.bottom + 1).map((e) => a.value(e, t))) : n.slice(e.top, e.bottom + 1).map((t) => r.slice(e.left, e.right + 1).map((e) => a.value(t, e))), c = a.formula ? o ? r.slice(e.left, e.right + 1).map((t) => n.slice(e.top, e.bottom + 1).map((e) => a.formula(e, t))) : n.slice(e.top, e.bottom + 1).map((t) => r.slice(e.left, e.right + 1).map((e) => a.formula(t, e))) : void 0;
		l = {
			row: t.top,
			col: t.left
		}, u = {
			row: t.bottom,
			col: t.right
		}, I((l, u) => {
			let d = t.top + l, f = t.left + u, p = o ? d : f, m = o ? e.top : e.left, h = o ? e.bottom : e.right;
			if (p >= m && p <= h) return;
			let g = o ? f - e.left : d - e.top, _ = s[g];
			if (a.shift && c?.[g]?.some((e) => e)) {
				let e = _.length, t = p > h ? (p - h - 1) % e : e - 1 - (m - p - 1) % e, s = c[g]?.[t];
				if (s === void 0) return i(_[t]);
				let l = m + t;
				return a.shift(s, o ? {
					rowId: n[l],
					columnId: r[f]
				} : {
					rowId: n[d],
					columnId: r[l]
				}, {
					rowId: n[d],
					columnId: r[f]
				});
			}
			return i(p > h ? b(_, p - h) : b([..._].reverse(), m - p));
		});
	}, M = (e) => {
		if (e.target !== m) return;
		e.preventDefault(), e.stopPropagation();
		let t = g(), n = a.rowIds(), r = a.columnIds(), o = r[t.left - 1] ?? r[t.right + 1], s = t.bottom;
		for (; o !== void 0 && s + 1 < n.length && i(a.value(n[s + 1], o)) !== "";) s++;
		s > t.bottom && j(t, {
			...t,
			bottom: s
		});
	}, N = () => {
		d = !1;
		let e = h;
		if (!e) return;
		h = void 0;
		let { from: t, to: n } = e;
		n.top !== t.top || n.bottom !== t.bottom || n.left !== t.left || n.right !== t.right ? j(t, n) : v();
	}, P = () => T(c.activeElement), F = () => {
		let e = _();
		return e?.rowIds.map((t) => e.columnIds.map((e) => i(a.value(t, e))));
	}, I = (e) => {
		let t = _();
		if (!t) return;
		let n = [], o = t.rowIds.map((o, s) => t.columnIds.map((t, c) => {
			let l = e(s, c), u = l ?? i(a.value(o, t));
			return l !== void 0 && a.editable(t) && n.push({
				rowId: o,
				columnId: t,
				text: u
			}), r(u);
		}));
		n.length && a.write(n, {
			rowId: t.rowIds[0],
			columnId: t.columnIds[0]
		}, o.map((e) => e.join("	")).join("\n")), x();
	}, L = (e) => {
		if (E(e.target)) return;
		let n = /^Arrow(Up|Down|Left|Right)$/.exec(e.key)?.[1], r = e.ctrlKey || e.metaKey;
		if (t.selectAll !== !1 && r && e.key.toLowerCase() === "a" && a.rowIds().length) {
			e.preventDefault(), e.stopPropagation(), l = {
				row: 0,
				col: 0
			}, u = {
				row: a.rowIds().length - 1,
				col: a.columnIds().length - 1
			}, x();
			return;
		}
		if (n && e.shiftKey && !e.altKey) {
			let t = u ?? P();
			if (!t) return;
			l ??= t;
			let s = getComputedStyle(o).direction === "rtl" ? -1 : 1, c = a.rowIds(), d = a.columnIds(), f = n === "Down" ? 1 : n === "Up" ? -1 : 0, p = s * (n === "Right" ? 1 : n === "Left" ? -1 : 0), m = (e) => e.row >= 0 && e.row < c.length && e.col >= 0 && e.col < d.length, h = (e) => i(a.value(c[e.row], d[e.col])) !== "", g = (e) => ({
				row: e.row + f,
				col: e.col + p
			}), _ = g(t);
			if (!m(_)) _ = t;
			else if (r) {
				let e = h(t) && h(_);
				for (; m(g(_)) && !(e ? !h(g(_)) : h(_));) _ = g(_);
			}
			u = O(_), e.preventDefault(), e.stopPropagation(), x();
			return;
		}
		let s = _(), c = e.key.toLowerCase();
		if (r && t.fill !== !1 && s) {
			let t = F();
			if (c === "d" && s.rowIds.length > 1) {
				e.preventDefault(), I((e, n) => {
					if (!e) return;
					let r = {
						rowId: s.rowIds[0],
						columnId: s.columnIds[n]
					}, i = a.formula?.(r.rowId, r.columnId);
					return i !== void 0 && a.shift ? a.shift(i, r, {
						rowId: s.rowIds[e],
						columnId: r.columnId
					}) : t[0][n];
				});
				return;
			}
			if (c === "r" && s.columnIds.length > 1) {
				e.preventDefault(), I((e, n) => {
					if (!n) return;
					let r = {
						rowId: s.rowIds[e],
						columnId: s.columnIds[0]
					}, i = a.formula?.(r.rowId, r.columnId);
					return i !== void 0 && a.shift ? a.shift(i, r, {
						rowId: r.rowId,
						columnId: s.columnIds[n]
					}) : t[e][0];
				});
				return;
			}
		}
		t.clear !== !1 && (e.key === "Delete" || e.key === "Backspace") && s ? (e.preventDefault(), e.stopPropagation(), I(() => "")) : (n || e.key === "Escape") && S();
	}, R, z = () => {
		let e = _();
		e && a.formula && (R = {
			text: "",
			rowIds: e.rowIds,
			columnIds: e.columnIds,
			formulas: e.rowIds.map((t) => e.columnIds.map((e) => a.formula(t, e)))
		});
		let o = e?.rowIds.map((o) => e.columnIds.map((e) => {
			let s = a.value(o, e), c = i(s);
			return r(typeof s == "string" && t.formulaGuard !== !1 ? String(n(c, { formulaGuard: "prefix" })) : c);
		}).join("	")).join("\n");
		return R && o !== void 0 && (R.text = o), o;
	}, B = (e) => {
		let n = z();
		n === void 0 || E(e.target) || (e.preventDefault(), e.clipboardData?.setData("text/plain", n), t.interop !== !1 && e.clipboardData?.setData("text/html", C(n)));
	}, V = (e) => {
		t.cut !== !1 && _() && !E(e.target) && (B(e), e.stopPropagation(), I(() => ""));
	}, H = (n) => {
		if (t.paste === !1 || E(n.target)) return;
		let r = n.clipboardData?.getData("text/plain") ?? "", i = t.interop !== !1 && !r ? n.clipboardData?.getData("text/html") ?? "" : "", o = i ? w(i, c) : e(r), s = g(), d = s ? {
			row: s.top,
			col: s.left
		} : P();
		if (!o.length || !d) return;
		n.preventDefault(), n.stopPropagation();
		let f = o.length === 1 && o[0].length === 1;
		f && s || (l = d, u = {
			row: Math.min(d.row + o.length - 1, a.rowIds().length - 1),
			col: Math.min(d.col + Math.max(...o.map((e) => e.length)) - 1, a.columnIds().length - 1)
		});
		let p = R && a.shift && n.clipboardData?.getData("text/plain") === R.text ? R : void 0;
		I((e, t) => {
			let n = f ? o[0][0] : o[e]?.[t], r = _(), i = f ? 0 : e, s = f ? 0 : t, c = p?.formulas[i]?.[s], l = {
				rowId: r?.rowIds[e],
				columnId: r?.columnIds[t]
			};
			return p && c !== void 0 && l.rowId && l.columnId ? a.shift(c, {
				rowId: p.rowIds[i],
				columnId: p.columnIds[s]
			}, {
				rowId: l.rowId,
				columnId: l.columnId
			}) : n;
		});
	};
	a.expose?.({
		select(e) {
			let t = a.rowIds().length, n = a.columnIds().length;
			if (!t || !n) return;
			let r = (e, t) => Math.max(0, Math.min(e, t));
			l = {
				row: r(e.top, t - 1),
				col: r(e.left, n - 1)
			}, u = {
				row: r(e.bottom ?? e.top, t - 1),
				col: r(e.right ?? e.left, n - 1)
			}, x();
		},
		get: () => _(),
		clear: S
	});
	let U = new (c.defaultView ?? window).MutationObserver(v);
	return U.observe(o, {
		subtree: !0,
		childList: !0,
		attributes: !0,
		attributeFilter: ["class"]
	}), o.addEventListener("pointerdown", D), o.addEventListener("pointerover", A), c.addEventListener("pointerup", N), s.addEventListener("keydown", L, !0), s.addEventListener("copy", B, !0), s.addEventListener("cut", V, !0), s.addEventListener("dblclick", M, !0), s.addEventListener("paste", H, !0), () => {
		U.disconnect(), o.removeEventListener("pointerdown", D), o.removeEventListener("pointerover", A), c.removeEventListener("pointerup", N), s.removeEventListener("keydown", L, !0), s.removeEventListener("copy", B, !0), s.removeEventListener("cut", V, !0), s.removeEventListener("dblclick", M, !0), s.removeEventListener("paste", H, !0), f.remove(), p.remove(), m.remove(), a.expose?.(void 0);
	};
}
var S = (e) => e.replace(/[&<>"]/g, (e) => `&#${e.charCodeAt(0)};`);
function C(t) {
	return `<table>${e(t).map((e) => `<tr>${e.map((e) => `<td>${S(e).replace(/\n/g, "<br>")}</td>`).join("")}</tr>`).join("")}</table>`;
}
function w(e, t) {
	let n = t.createElement("template");
	return n.innerHTML = e, Array.from(n.content.querySelectorAll("tr")).map((e) => Array.from(e.querySelectorAll("td, th")).map((e) => {
		for (let t of Array.from(e.querySelectorAll("br"))) t.replaceWith("\n");
		return e.textContent ?? "";
	}));
}
export { x as mountElementSpreadsheet };
