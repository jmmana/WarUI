import { t as e } from "./warui-clipboard-paste.mjs";
// ../gemini-lote3/packages/core/dist/grid/change-store.js
var t = (e, t) => Object.is(e, t) || e instanceof Date && t instanceof Date && e.getTime() === t.getTime() || typeof e == "object" && typeof t == "object" && e !== null && t !== null && JSON.stringify(e) === JSON.stringify(t);
function n(e, n) {
	return [.../* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(n)])].filter((r) => !t(e[r], n[r])).map((t) => ({
		field: t,
		original: e[t],
		current: n[t]
	}));
}
function r(e, r = {}) {
	let i = /* @__PURE__ */ new Map(), a = [], o = [], s = [], c, l = 0, u = 0, d, f = () => e.rows().map((t, n) => e.idOf(t, n)), p = (e) => f().indexOf(e), m = () => r.onChange?.(), h = (t) => e.label?.(t) ?? {
		edit: "Edit",
		add: "Add row",
		remove: "Delete rows"
	}[t], g = () => {
		a = f(), i = new Map(e.rows().map((e, t) => [a[t], e])), o = [], s = [], c = void 0, l = 0, d = void 0, m();
	}, _ = () => {
		let t = [], r = /* @__PURE__ */ new Set();
		e.rows().forEach((a, o) => {
			let s = e.idOf(a, o);
			r.add(s);
			let c = i.get(s);
			if (!c) t.push({
				rowId: s,
				type: "added",
				row: a,
				original: void 0,
				fields: n({}, a)
			});
			else if (c !== a) {
				let e = n(c, a);
				e.length && t.push({
					rowId: s,
					type: "updated",
					row: a,
					original: c,
					fields: e
				});
			}
		});
		for (let [e, n] of i) r.has(e) || t.push({
			rowId: e,
			type: "deleted",
			row: n,
			original: n,
			fields: []
		});
		return t;
	}, v = (e) => JSON.stringify(e.operations)?.length ?? 0, y = () => {
		let e = r.maxSteps ?? 100, t = (r.maxMemoryKb ?? 1e400) * 1024, n = [], i = t === 1e400 ? 0 : o.reduce((e, t) => e + v(t), 0);
		for (; o.length && (o.length > e || i > t);) {
			let e = o.shift();
			t !== 1e400 && (i -= v(e)), n.push(e);
		}
		n.length && r.onTrimmed?.(n);
	}, b = (e, t) => {
		t.length && (o.push({
			id: ++u,
			label: e,
			operations: t,
			syncState: "unsaved"
		}), s = [], y());
	}, x = (e, t) => {
		c ? c.operations.push(e) : b(t, [e]), m();
	}, S = (e) => {
		if (l++ > 0) return;
		c = {
			label: e,
			operations: []
		};
		let t = c;
		setTimeout(() => {
			c === t && (r.onWarning?.(`History group "${e}" was not closed.`), l = 1, C());
		}, 0);
	}, C = () => {
		if (!l || --l > 0 || !c) return;
		let { label: e, operations: t } = c;
		c = void 0, b(e, t), m();
	}, w = (t, n) => {
		let r = e.rows().slice(), i = p(t.rowId);
		if (t.type === "set") {
			if (i < 0) return;
			r[i] = {
				...r[i],
				[t.field]: n ? t.before : t.after
			};
		} else if (t.type === "add" === n) {
			if (i < 0) return;
			r.splice(i, 1);
		} else {
			if (i >= 0) return;
			r.splice(Math.min(t.index, r.length), 0, t.row);
		}
		e.setRows(r);
	}, T = (e) => {
		let t = (e ? o : s).pop();
		if (!t) return;
		let n = e ? [...t.operations].reverse() : t.operations;
		for (let t of n) w(t, e);
		return (e ? s : o).push(t), m(), t;
	};
	return {
		reset: g,
		getPendingChanges: _,
		hasChanges: () => _().length > 0,
		getRowState(e) {
			return _().find((t) => t.rowId === e)?.type ?? "unchanged";
		},
		original: (e) => i.get(e),
		record: x,
		setValues: (n, r, i = h("edit")) => {
			let a = p(n);
			if (a < 0) return !1;
			let o = e.rows().slice(), s = o[a], l = Object.keys(r).filter((e) => !t(s[e], r[e]));
			if (!l.length) return !1;
			o[a] = {
				...s,
				...r
			}, e.setRows(o);
			let u = l.map((e) => ({
				type: "set",
				rowId: n,
				field: e,
				before: s[e],
				after: r[e]
			}));
			return c ? c.operations.push(...u) : b(i, u), m(), !0;
		},
		addRow: (t, n = e.rows().length) => {
			let r = e.rows().slice();
			r.splice(n, 0, t), e.setRows(r), x({
				type: "add",
				rowId: e.idOf(t, n),
				row: t,
				index: n
			}, h("add"));
		},
		removeRows: (t) => {
			S(h("remove"));
			for (let n of t) {
				let t = p(n);
				if (t < 0) continue;
				let r = e.rows().slice(), [i] = r.splice(t, 1);
				e.setRows(r), x({
					type: "remove",
					rowId: n,
					row: i,
					index: t
				}, h("remove"));
			}
			C();
		},
		confirm: (e, t) => {
			t === void 0 ? (i.delete(e), a = a.filter((t) => t !== e)) : (i.set(e, t), a.includes(e) || a.push(e));
			let n = new Set(_().map((e) => e.rowId));
			for (let e of o) e.operations.every((e) => !n.has(e.rowId)) && (e.syncState = "saved");
			m();
		},
		renameRow: (e, t) => {
			let n = (n) => ({
				...n,
				operations: n.operations.map((n) => n.rowId === e ? {
					...n,
					rowId: t
				} : n)
			});
			o = o.map(n), s = s.map(n);
		},
		revertRow: (t) => {
			let n = i.get(t), r = p(t), c = e.rows().slice();
			n ? r >= 0 ? c[r] = n : c.splice(Math.min(a.indexOf(t), c.length), 0, n) : r >= 0 && c.splice(r, 1), e.setRows(c);
			let l = (e) => e.operations.every((e) => e.rowId !== t);
			o = o.filter(l), s = s.filter(l), m();
		},
		beginTransaction() {
			d = o.at(-1)?.id ?? 0;
		},
		commitTransaction() {
			g();
		},
		rollbackTransaction() {
			if (d !== void 0) {
				let e = d;
				for (; (o.at(-1)?.id ?? 0) > e;) T(!0);
				s = [], d = void 0, m();
				return;
			}
			let t = new Map(e.rows().map((t, n) => [e.idOf(t, n), t]));
			e.setRows(a.flatMap((e) => {
				let n = i.get(e) ?? t.get(e);
				return n ? [n] : [];
			})), o = [], s = [], m();
		},
		beginHistoryGroup: S,
		endHistoryGroup: C,
		undo: () => T(!0),
		redo: () => T(!1),
		getHistory: () => o,
		historyState: () => ({
			undo: o.length,
			redo: s.length,
			canUndo: o.length > 0,
			canRedo: s.length > 0
		}),
		clearHistory() {
			o = [], s = [], m();
		}
	};
}
// ../gemini-lote3/packages/core/dist/grid/change-sync.js
var i = (e) => e === void 0 || e === 408 || e === 429 || e >= 500, a = (e, t) => new Promise((n) => {
	let r = () => {
		clearTimeout(i), t.removeEventListener("abort", r), n();
	}, i = setTimeout(r, e);
	t.addEventListener("abort", r);
}), o = (e) => new Promise((t) => {
	if (globalThis.navigator?.onLine !== !1) return t();
	let n = () => {
		globalThis.removeEventListener("online", n), e.removeEventListener("abort", n), t();
	};
	globalThis.addEventListener("online", n), e.addEventListener("abort", n);
});
function s(e, t) {
	let { store: r } = t, s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), d = new AbortController(), f = {
		done: 0,
		total: 0,
		running: !1
	}, p = [], m = 0, h = !!e.log, g = typeof e.log == "object" ? e.log : {}, _ = (e, t, n, r, i = m) => {
		if (!h) return;
		let a = r && Object.fromEntries(Object.entries(r).map(([e, t]) => [e, g.redact?.includes(e) ? "***" : t]));
		p.push({
			transactionId: i,
			time: (/* @__PURE__ */ new Date()).toISOString(),
			action: e,
			rowId: n,
			outcome: t,
			...a && { values: a }
		});
		let o = g.maxEntries ?? 500;
		p.length > o && p.splice(0, p.length - o);
	}, v = (e) => r.getPendingChanges().find((t) => t.rowId === e), y = (t, r) => {
		let i = t.original, a = new Set(t.fields.map((e) => e.field)), o = new Set(r && i ? n(i, r).map((e) => e.field) : []), s = r ? n(r, t.row).filter((t) => t.field !== e.versionField).map(({ field: e, original: t, current: n }) => ({
			field: e,
			base: i?.[e],
			mine: n,
			theirs: t,
			auto: a.has(e) ? o.has(e) ? void 0 : "mine" : "theirs"
		})) : [];
		return {
			rowId: t.rowId,
			base: i,
			local: t.row,
			server: r,
			fields: s
		};
	}, b = (e, i) => {
		let a = l.get(e);
		if (!a) return !1;
		let { server: o } = a;
		if (l.delete(e), s.delete(e), o === null) r.confirm(e, void 0), i === "theirs" && t.write(e, void 0);
		else {
			let s = { ...o };
			for (let e of a.fields) (typeof i == "string" ? i : i[e.field] ?? e.auto ?? "mine") === "mine" && (s[e.field] = e.mine);
			r.confirm(e, o);
			let c = t.rowOf(e) ?? a.local, l = Object.fromEntries(n(c, s).map((e) => [e.field, e.current]));
			r.setValues(e, l, t.resolveLabel?.() ?? "Resolve conflict");
		}
		return _("resolution", "resolved", e), t.changed(), !0;
	}, x = async (u, d, f) => {
		let p = e.retry?.maxAttempts ?? 3, m = e.retry?.retryOn ?? i, h = e.retry?.backoff ?? ((e) => Math.min(8e3, 250 * 2 ** (e - 1)) * (.75 + Math.random() / 2)), g = 0;
		for (let i = 1;; i++) {
			await o(d);
			let x = v(u);
			if (!x || d.aborted) return;
			let S = e.versionField ? x.original?.[e.versionField] : void 0;
			s.set(u, "pending"), t.changed();
			try {
				let a = await e.send(x, {
					signal: d,
					attempt: i,
					version: S
				}), o = typeof a == "object" && a ? a : void 0;
				if (x.type === "deleted") r.confirm(u, void 0);
				else {
					let e = o ?? x.row, i = t.rowOf(u);
					if (i) {
						let a = Object.fromEntries(n(x.row, i).map((e) => [e.field, e.current])), o = t.write(u, {
							...e,
							...a
						}) ?? u;
						o !== u && (r.confirm(u, void 0), r.renameRow(u, o), s.set(o, "synced")), r.confirm(o, Object.keys(a).length ? e : t.rowOf(o));
					} else r.confirm(u, e);
				}
				s.set(u, "synced"), c.delete(u), _("save", "saved", u, x.row, f), e.undoSaved !== "off" && e.undoSaved !== void 0 || r.hasChanges() || r.clearHistory();
				return;
			} catch (n) {
				let o = n ?? {}, v = o.message ?? String(n);
				if (d.aborted) {
					s.delete(u);
					return;
				}
				if ((o.status === 409 || o.status === 412) && e.concurrency !== "none" && o.server !== void 0) {
					let t = y(x, o.server);
					l.set(u, t), s.set(u, "conflict"), _("conflict", v, u, void 0, f);
					let n = e.resolver?.(t) ?? (e.autoMerge && t.server && t.fields.every((e) => e.auto) ? {} : void 0);
					if (n !== void 0 && g++ < 5 && b(u, n)) {
						i = 0;
						continue;
					}
					return;
				}
				if (o.status === 422 && o.errors && t.serverErrors(o.errors), i < p && m(o.status)) {
					if (_("retry", v, u, void 0, f), await a(h(i), d), !d.aborted) continue;
					s.delete(u);
					return;
				}
				s.set(u, "failed"), c.set(u, v), _("save", v, u, void 0, f), e.onFailure === "rollback" && (r.revertRow(u), s.delete(u), _("rollback", "reverted", u, void 0, f)), t.failed(u, v);
				return;
			}
		}
	}, S = (e, n, r) => {
		let i = (u.get(e) ?? Promise.resolve()).then(() => x(e, n, r)).finally(() => {
			u.get(e) === i && u.delete(e), t.changed();
		});
		return u.set(e, i), i;
	}, C = async (e = {}) => {
		let n = d.signal, i = () => w();
		e.signal?.addEventListener("abort", i), e.signal?.aborted && w();
		let a = ++m, o = r.getPendingChanges().map((e) => e.rowId).filter((n) => (!e.rowIds || e.rowIds.includes(n)) && !l.has(n) && !t.invalid(n));
		f = {
			done: 0,
			total: o.length,
			running: !0
		}, t.changed();
		for (let r of o) {
			if (n.aborted || e.signal?.aborted) break;
			await S(r, n, a), f = {
				...f,
				done: f.done + 1
			}, t.changed();
		}
		e.signal?.removeEventListener("abort", i), f = {
			...f,
			running: !1
		};
		let u = new Set(r.getPendingChanges().map((e) => e.rowId)), p = n.aborted || !!e.signal?.aborted;
		return t.changed(), {
			saved: o.filter((e) => s.get(e) === "synced"),
			failed: o.filter((e) => c.has(e)),
			conflicts: o.filter((e) => l.has(e)),
			cancelled: p ? o.filter((e) => u.has(e)) : []
		};
	};
	function w() {
		if (!d.signal.aborted) {
			d.abort(), d = new AbortController();
			for (let [e, t] of s) t === "pending" && s.delete(e);
			_("cancel", "cancelled"), t.changed();
		}
	}
	return {
		save: C,
		cancelSave: w,
		edited(n, r) {
			_("edit", "local", n, r, m + 1), c.delete(n), s.get(n) !== "conflict" && s.delete(n), e.mode === "auto" && !t.invalid(n) && S(n, d.signal, ++m);
		},
		retryFailed: () => C({ rowIds: [...c.keys()] }),
		discardFailed() {
			for (let e of [...c.keys()]) r.revertRow(e), c.delete(e), s.delete(e), _("rollback", "discarded", e);
			t.changed();
		},
		rollbackRow(e) {
			r.revertRow(e), c.delete(e), l.delete(e), s.delete(e), _("rollback", "reverted", e), t.changed();
		},
		getRowSyncState: (e) => s.get(e) ?? (v(e) ? "pending" : "synced"),
		stateOf: (e) => s.get(e),
		getFailures: () => c,
		getConflicts: () => [...l.values()],
		resolveConflict(e, t) {
			return b(e, t) ? (v(e) && S(e, d.signal, ++m), !0) : !1;
		},
		getProgress: () => ({ ...f }),
		getTransactionLog: () => [...p],
		exportTransactionLog: () => JSON.stringify({
			schemaVersion: 1,
			entries: p
		}, null, 2),
		setLogging(e) {
			h = e;
		},
		note: _
	};
}
// ../gemini-lote3/packages/core/dist/grid/element-changes.js
var c = (e, t) => {
	if (typeof t == "number") {
		let t = Number(e.trim());
		return e.trim() && Number.isFinite(t) ? { value: t } : {
			value: e,
			message: "number"
		};
	}
	if (typeof t == "boolean") {
		let t = e.trim().toLowerCase();
		return t === "true" || t === "false" ? { value: t === "true" } : {
			value: e,
			message: "boolean"
		};
	}
	return { value: e };
}, l = 0, u = (e, t) => {
	for (let t of Object.keys(e)) delete e[t];
	Object.assign(e, t);
};
function d(t, n, i) {
	let a = t, o = {}, d = { ...t.sync }, f, p, m = !1, h = () => {
		m || (m = !0, queueMicrotask(() => {
			m = !1;
			let e = _.getPendingChanges(), t = _.historyState();
			a.onChange?.(e), a.onHistoryChange?.(t), n.changed(e, t), f?.(), n.redraw();
		}));
	}, g = () => u(o, {
		...a,
		onTrimmed: (e) => a.onHistoryTrimmed?.(e),
		onWarning: a.onWarning ?? ((e) => console.warn(e)),
		onChange: h
	});
	g();
	let _ = r({
		rows: () => n.rows(),
		setRows: (e) => n.setRows(e),
		idOf: (e, t) => n.idOf(e, t),
		label: (e) => e === "edit" ? i().editRowLabel : e === "add" ? i().addRowLabel : i().deleteRowsLabel
	}, o), v = (e) => n.rows().find((t, r) => n.idOf(t, r) === e), y = a.sync && s(d, {
		store: _,
		resolveLabel: () => i().conflictResolve,
		invalid: (e) => n.checking()?.api.getIssues().some((t) => t.rowId === e && t.severity === "error") ?? !1,
		serverErrors: (e) => n.checking()?.api.setServerErrors(e),
		write: (e, t) => {
			let r = n.rows().slice(), i = r.findIndex((t, r) => n.idOf(t, r) === e);
			if (!(i < 0)) return t ? r[i] = t : r.splice(i, 1), n.setRows(r), t && n.idOf(t, i);
		},
		rowOf: v,
		changed: h,
		failed: (e, t) => n.saveFailed(e, t)
	}), b = (e) => {
		let t = n.checking(), r = n.columns(), i = () => {
			for (let t of new Set(e.map((e) => e.rowId))) y?.edited(t, v(t));
		}, a = t ? e.flatMap(({ rowId: e, columnId: n }) => {
			let i = v(e), a = r.find((e) => e.id === n);
			return i && a ? [t.edited(e, a.id, i[a.field])] : [];
		}) : [];
		a.length ? Promise.all(a).then(i, i) : i();
	}, x = (e) => n.columns().find((t) => t.field === e)?.id, S = async (e) => {
		let t = _.getHistory(), r = e ? t.at(-1) : void 0, i = r?.syncState === "saved";
		if (i && a.sync?.undoSaved === "confirm" && !await a.sync.confirmUndo?.(new Set(r.operations.map((e) => e.rowId)).size)) return !1;
		let o = e ? _.undo() : _.redo();
		if (!o) return !1;
		let s = o.operations.map((e) => ({
			rowId: e.rowId,
			columnId: e.type === "set" ? x(e.field) : void 0
		}));
		if (s[0] && n.focus(s[0].rowId, s[0].columnId), i && y) {
			let e = [...new Set(s.map((e) => e.rowId))], t = await y.save({ rowIds: e });
			if (y.note("undo", t.conflicts.length ? "blocked" : "saved"), t.conflicts.length || t.failed.length) {
				let t = y.getConflicts();
				for (let t of e) y.rollbackRow(t);
				return a.onUndoBlocked?.(t), !1;
			}
		} else b(s);
		return !0;
	}, C = async (t, r = n.activeCell()) => {
		let o = typeof a.paste == "object" ? a.paste : {}, s = {
			applied: 0,
			skipped: 0,
			flagged: 0
		};
		if (!r) return s;
		let l = e(t), u = n.shownIds(), d = n.columns(), f = u.indexOf(r.rowId), m = d.findIndex((e) => e.id === r.columnId);
		if (f < 0 || m < 0) return s;
		let h = n.checking(), g = 0, y = l.flatMap((e, t) => e.flatMap((e, n) => {
			let r = u[f + t], i = d[m + n], a = r === void 0 ? void 0 : v(r);
			return !r || !i?.editable || !a ? (g++, []) : [{
				rowId: r,
				column: i,
				row: a,
				text: e
			}];
		})), x = /* @__PURE__ */ new Map(), S = y.map((e) => {
			let { value: t, message: n } = c(e.text, e.row[e.column.field]);
			return x.set(e.rowId, {
				...x.get(e.rowId) ?? e.row,
				[e.column.field]: t
			}), {
				...e,
				value: t,
				bad: n
			};
		}), C = Array(S.length), w = 0;
		await Promise.all(Array.from({ length: o.concurrency ?? 6 }, async () => {
			for (; w < S.length;) {
				let e = w++, t = S[e], n = t.bad ? i().pasteType(t.column.header, t.bad) : await h?.check(t.rowId, t.column.id, t.value, x.get(t.rowId));
				C[e] = {
					rowId: t.rowId,
					columnId: t.column.id,
					text: t.text,
					value: t.value,
					message: n || void 0
				};
			}
		}));
		let T = {
			cells: C,
			invalid: C.filter((e) => e.message)
		}, E = o.policy ?? "reject", D = await o.beforeApply?.(T);
		typeof D == "string" && (E = D);
		let O = D === !1;
		if (E === "ask") {
			let e = T.invalid.length ? await p?.(T) : "valid";
			e ? E = e : O = !0;
		}
		let k = O || E === "reject" && T.invalid.length ? [] : E === "flag" ? C : C.filter((e) => !e.message);
		_.beginHistoryGroup(i().pasteLabel(k.length));
		for (let e of k) {
			let t = d.find((t) => t.id === e.columnId).field;
			_.setValues(e.rowId, { [t]: e.value });
		}
		_.endHistoryGroup(), b(k);
		let A = {
			applied: k.filter((e) => !e.message).length,
			skipped: C.length - k.length + g,
			flagged: k.filter((e) => e.message).length
		};
		return o.onResult?.(A), A;
	}, w = {
		saved: [],
		failed: [],
		conflicts: [],
		cancelled: []
	}, T = {
		getPendingChanges: _.getPendingChanges,
		hasChanges: _.hasChanges,
		getRowState: (e) => _.getRowState(e),
		setValues(e, t, n) {
			let r = _.setValues(e, t, n);
			return r && b(Object.keys(t).map((t) => ({
				rowId: e,
				columnId: x(t)
			}))), r;
		},
		addRow(e, t) {
			_.addRow(e, t), b([{ rowId: n.idOf(e, t ?? n.rows().length - 1) }]);
		},
		removeRows(e) {
			_.removeRows(e), b(e.map((e) => ({ rowId: e })));
		},
		beginTransaction: () => _.beginTransaction(),
		commitTransaction: () => _.commitTransaction(),
		rollbackTransaction() {
			y?.cancelSave(), _.rollbackTransaction(), n.checking()?.api.clear();
		},
		undo: () => S(!0),
		redo: () => S(!1),
		historyState: _.historyState,
		getHistory: _.getHistory,
		beginHistoryGroup: _.beginHistoryGroup,
		endHistoryGroup: _.endHistoryGroup,
		paste: C,
		save: (e) => y?.save(e) ?? Promise.resolve(w),
		cancelSave: () => y?.cancelSave(),
		retryFailed: () => y?.retryFailed() ?? Promise.resolve(w),
		discardFailed: () => y?.discardFailed(),
		rollbackRow(e) {
			y ? y.rollbackRow(e) : _.revertRow(e);
		},
		getRowSyncState: (e) => y?.getRowSyncState(e) ?? (_.getRowState(e) === "unchanged" ? "synced" : "pending"),
		getProgress: () => y?.getProgress() ?? {
			done: 0,
			total: 0,
			running: !1
		},
		getConflicts: () => y?.getConflicts() ?? [],
		resolveConflict(e, t) {
			return y?.resolveConflict(e, t) ?? !1;
		},
		getTransactionLog: () => y?.getTransactionLog() ?? [],
		exportTransactionLog: () => y?.exportTransactionLog() ?? JSON.stringify({
			schemaVersion: 1,
			entries: []
		})
	}, E, D = (e) => (E || (E = new Map(_.getPendingChanges().map((e) => [e.rowId, e])), queueMicrotask(() => E = void 0)), E.get(e));
	return {
		api: T,
		store: _,
		reset() {
			E = void 0, _.reset();
		},
		update(e) {
			return !!e.sync == !!a.sync && (a = e, g(), e.sync && u(d, e.sync), f?.(), !0);
		},
		edited(e, t, r, a) {
			let o = n.columns().find((e) => e.id === t);
			o && (_.record({
				type: "set",
				rowId: e,
				field: o.field,
				before: r,
				after: a
			}, i().editLabel(o.header)), b([{
				rowId: e,
				columnId: t
			}]));
		},
		cellClass(e, t) {
			if (a.indicator === !1) return;
			let r = y?.stateOf(e), i = D(e), o = n.columns().find((e) => e.id === t)?.field, s = i?.type === "added" || i?.fields.some((e) => e.field === o);
			return [
				s && (i?.type === "added" ? "is-added" : "is-dirty"),
				s && r === "pending" && "is-syncing",
				r === "failed" && "is-failed",
				r === "conflict" && "is-conflict"
			].filter(Boolean).join(" ") || void 0;
		},
		mount(e, t) {
			let n = e.ownerDocument, r = i(), o = [], s = (e, n) => {
				t.addEventListener(e, n), o.push(() => t.removeEventListener(e, n));
			}, c = (e) => e.target?.closest("input, textarea, select, [contenteditable]");
			a.keyboard !== !1 && s("keydown", (e) => {
				if (c(e) || !(e.ctrlKey || e.metaKey)) return;
				let t = e.key.toLowerCase();
				(t === "z" || t === "y") && (e.preventDefault(), S(t === "z" && !e.shiftKey));
			}), a.paste && s("paste", (e) => {
				if (c(e)) return;
				let t = e.clipboardData?.getData("text/plain");
				t && (e.preventDefault(), C(t));
			});
			let u = (e, t = "", r = "") => {
				let i = n.createElement(e);
				return t && (i.className = t), r && (i.textContent = r), i;
			}, d = (e, t, n = !1) => {
				let r = u("button", "wg-btn", e);
				return r.type = "button", r.disabled = n, r.addEventListener("click", t), r;
			}, m, h = null, g = () => {
				m && (m.remove(), m = void 0, h instanceof HTMLElement && h.isConnected ? h.focus() : t.focus());
			}, v = (t, r, i) => {
				g(), h = n.activeElement;
				let a = u("div", "wg-dialog");
				a.setAttribute("role", "dialog"), a.setAttribute("aria-label", t);
				let o = u("div", "wg-dialog-actions");
				return o.append(...i), a.append(u("p", "", t), ...r, o), e.append(a), m = a, a.querySelector("input, button")?.focus(), a;
			};
			o.push(g), p = (e) => new Promise((t) => {
				let n = u("ul");
				for (let t of e.invalid.slice(0, 50)) n.append(u("li", "", `${t.rowId}: "${t.text}" ${t.message}`));
				let i = (e) => () => {
					g(), t(e);
				};
				v(r.pasteSummary(e.cells.length - e.invalid.length, e.invalid.length), [n], [
					d(r.pasteValid, i("valid")),
					d(r.pasteAll, i("flag")),
					d(r.cancel, i(!1))
				]).addEventListener("keydown", (e) => {
					e.key === "Escape" && i(!1)();
				});
			});
			let b = () => {
				let e = T.getConflicts()[0];
				if (!e) return;
				let { rowId: t } = e, n = (e) => () => {
					g(), T.resolveConflict(t, e);
				}, i = {}, a = `wg-conflict-${++l}`, o = e.fields.map((e) => {
					let t = u("fieldset");
					t.append(u("legend", "", `${e.field}${e.auto ? ` (${r.conflictMerged})` : ""} · ${r.conflictBase}: ${String(e.base)}`)), i[e.field] = e.auto ?? "mine";
					for (let n of ["mine", "theirs"]) {
						let o = u("label"), s = u("input");
						s.type = "radio", s.name = `${a}-${e.field}`, s.value = n, s.checked = i[e.field] === n, s.addEventListener("change", () => i[e.field] = n), o.append(s, ` ${n === "mine" ? r.conflictMine : r.conflictTheirs}: ${String(e[n])}`), t.append(o);
					}
					return t;
				}), s = e.server === null;
				v(s ? r.conflictDeleted(t) : r.conflictTitle(t), o, [
					s ? d(r.conflictRecreate, n("mine")) : d(r.conflictResolve, n(i)),
					...s ? [d(r.conflictDiscard, n("theirs"))] : [],
					d(r.cancel, g)
				]).addEventListener("keydown", (e) => {
					e.key === "Escape" && g();
				});
			}, x = a.controls ? u("div", "wg-changes") : void 0, w = a.sync ? u("div", "wg-banner") : void 0, E = a.historyPanel ? u("section", "wg-issues wg-history") : void 0, D = a.logPanel ? u("section", "wg-issues wg-log") : void 0;
			x && (x.setAttribute("role", "group"), x.setAttribute("aria-label", r.changesLabel), e.prepend(x)), w && (w.setAttribute("role", "status"), x ? x.after(w) : e.prepend(w)), E?.setAttribute("aria-label", r.historyLabel), D?.setAttribute("aria-label", r.logLabel);
			for (let t of [E, D]) t && e.append(t);
			return o.push(() => {
				for (let e of [
					x,
					w,
					E,
					D
				]) e?.remove();
			}), f = () => {
				let e = _.getPendingChanges().length, t = _.historyState(), n = T.getProgress();
				if (x) {
					let i = u("span", "", r.changesCount(e));
					i.setAttribute("role", "status"), x.replaceChildren(i, d(r.undo, () => void S(!0), !t.canUndo), d(r.redo, () => void S(!1), !t.canRedo), ...a.sync ? [d(r.save, () => void T.save(), !e || n.running)] : [], ...n.running ? [d(r.cancel, () => T.cancelSave()), u("span", "", r.saveProgress(n.done, n.total))] : [], d(r.discardAll, () => T.rollbackTransaction(), !e));
				}
				if (w) {
					let e = [...y?.getFailures() ?? []], t = T.getConflicts(), n = [];
					e.length && n.push(u("span", "", r.saveFailed(e.length, e[0][1])), d(r.retry, () => void T.retryFailed()), d(r.discardFailed, () => T.discardFailed())), t.length && n.push(u("span", "", r.conflictCount(t.length)), d(r.conflictReview, b)), w.replaceChildren(...n), w.hidden = !n.length;
				}
				if (E) {
					let e = u("ol");
					for (let t of _.getHistory().slice(-50)) e.append(u("li", "", a.sync ? `${t.label} (${t.syncState === "saved" ? r.saved : r.unsaved})` : t.label));
					E.replaceChildren(u("p", "", r.historyLabel), e);
				}
				if (D) {
					let e = u("ol");
					for (let t of T.getTransactionLog().slice(-50)) e.append(u("li", "", `${t.time.slice(11, 19)} #${t.transactionId} ${t.action} ${t.rowId ?? ""} ${t.outcome}`));
					D.replaceChildren(u("p", "", r.logLabel), d(r.logExport, () => {
						let e = u("a");
						e.href = URL.createObjectURL(new Blob([T.exportTransactionLog()], { type: "application/json" })), e.download = "transaction-log.json", e.click(), setTimeout(() => URL.revokeObjectURL(e.href), 1e3);
					}), e);
				}
			}, f(), () => {
				f = void 0, p = void 0;
				for (let e of o) e();
			};
		}
	};
}
export { d as createElementChanges };
