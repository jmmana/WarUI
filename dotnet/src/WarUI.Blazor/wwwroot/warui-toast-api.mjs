import { i as e, n as t } from "./warui-dev-warn.mjs";
// packages/components/dist/components/toast/toast-history-constants.js
var n = 1, r = {
	enabled: !1,
	maxEntries: 100,
	storage: "memory",
	storageKey: "war-toast-history",
	writeDebounceMs: 250,
	loadTimeoutMs: 3e3,
	ttlMs: 0,
	pruneIntervalMs: 6e4,
	markReadOn: "manual",
	sync: {
		enabled: !1,
		channelName: "war-toast-sync",
		dismiss: !0,
		conflictStrategy: "lww"
	}
};
function i(e) {
	if (e != null) return typeof e == "string" ? e : e.textContent ?? "";
}
// packages/components/dist/components/toast/toast-history-host.js
function a(e) {
	return e;
}
// packages/components/dist/components/toast/toast-warnings.js
var o = {
	"WT-W001": "Unknown toast type; \"neutral\" is used.",
	"WT-W002": "Invalid duration; the default is used.",
	"WT-W003": "A lifecycle hook failed or timed out; the toast continues.",
	"WT-W004": "HTML mode was asked without a sanitizer; text is shown.",
	"WT-W005": "An action link used a blocked URL scheme.",
	"WT-W006": "A template name is not registered.",
	"WT-W007": "A render function threw; the plain text is shown.",
	"WT-W008": "A headless render did not apply getRootProps().",
	"WT-W009": "renderActions bound no action through the helpers.",
	"WT-W010": "A custom sanitizer failed; text is shown.",
	"WT-W011": "A listener or storage callback threw.",
	"WT-W012": "A built-in type cannot be replaced.",
	"WT-W014": "A custom transition animates layout properties; use transform and opacity.",
	"WT-W013": "The portal target could not be resolved; document.body is used.",
	"WT-D001": "The option \"timeout\" is deprecated; use \"duration\".",
	"WT-D002": "The option \"closable\" is deprecated; use \"closeButton\".",
	"WT-D003": "The option \"sticky\" is deprecated; use \"persistent\".",
	"WT-D004": "The option \"onClose\" is deprecated; use \"onRemoved\".",
	"WT-D005": "The option \"kind\" is deprecated; use \"type\".",
	"WT-S001": "The \"style\" option writes inline styles; keep it to token overrides.",
	"WT-S002": "A custom sanitizer is in use; its output is still checked against the allowlist.",
	"WT-S003": "An action link uses http: instead of https:."
}, s = {
	warnings: "console",
	ignoreWarnings: []
}, c = /* @__PURE__ */ new Set();
function l(e) {
	Object.assign(s, e), c.clear();
}
function u() {
	return globalThis.process?.env?.NODE_ENV === "production";
}
function d(e, n) {
	if (u() || s.ignoreWarnings.includes(e)) return;
	let r = `${e}:${n}`;
	if (c.has(r)) return;
	c.add(r);
	let i = {
		code: e,
		message: n
	};
	s.onWarning?.(i);
	let a = s.warnings;
	if (typeof a == "function") a(i);
	else if (a === "error") throw Error(`[${e}] ${n}`);
	else a === "console" && t("war-toast", `${e} ${n}`);
}
function f(e, t) {
	c.delete(`${e}:${t}`), d(e, t);
}
function ee(t) {
	e(t);
}
// packages/components/dist/components/toast/toast-history-entries.js
function te(e) {
	return e.config.enabled;
}
function ne(e, t) {
	let { sync: n, ...r } = typeof t == "boolean" ? { enabled: t } : {
		enabled: !0,
		...t
	};
	Object.assign(e.config, r), n && Object.assign(e.config.sync, n), e.config.enabled && (e.hydrate(), e.schedulePrune()), e.connect();
}
function re(e, t) {
	e.remoteDismiss = t;
}
function ie(e, t = {}) {
	e.expire();
	let n = t.text?.toLowerCase();
	return e.list.filter((e) => (t.type === void 0 || e.type === t.type) && (t.reason === void 0 || e.reason === t.reason) && (t.read === void 0 || e.read === t.read) && (t.group === void 0 || e.groups.includes(t.group)) && (t.since === void 0 || e.dismissedAt >= t.since) && (n === void 0 || `${e.message} ${e.description ?? ""}`.toLowerCase().includes(n))).map((e) => ({ ...e })).reverse();
}
function ae(e, t) {
	let n = e.list.find((e) => e.id === t);
	return n ? { ...n } : void 0;
}
function p(e) {
	return e.list.reduce((e, t) => e + +!t.read, 0);
}
function m(e, t) {
	return e.listeners.add(t), () => e.listeners.delete(t);
}
function oe(e, t, n, r = {}) {
	if (!e.config.enabled || r.history === !1 || e.config.include && !e.config.include(t)) return;
	let a = {
		schemaVersion: 1,
		id: t.id,
		message: i(t.message) ?? "",
		description: i(t.description),
		type: t.type,
		reason: n,
		shownAt: e.clock().now(),
		dismissedAt: e.clock().now(),
		read: e.config.markReadOn === "dismiss-by-user" && n === "user",
		count: t.count,
		groups: [...t.groups],
		meta: r.meta ?? t.data,
		sensitive: r.sensitive || void 0
	};
	for (let t of [r.redact, e.config.redact]) a && t && (a = t(a));
	if (a) return e.insert(a), e.emit({
		type: "add",
		entries: [a]
	}), e.post({
		type: "add",
		entries: [a]
	}), { ...a };
}
function se(e, t) {
	return e.setRead(typeof t == "string" ? [t] : t, !0);
}
function ce(e, t) {
	return e.setRead(typeof t == "string" ? [t] : t, !1);
}
function le(e) {
	return e.setRead(e.list.filter((e) => !e.read).map((e) => e.id), !0);
}
function ue(e, t) {
	let n = e.list.findIndex((e) => e.id === t);
	if (n < 0) return !1;
	let [r] = e.list.splice(n, 1);
	return e.changed({
		type: "remove",
		entries: [r]
	}), e.post({
		type: "remove",
		ids: [t]
	}), !0;
}
function de(e, t) {
	let n = t ? new Set(e.get(t).map((e) => e.id)) : new Set(e.list.map((e) => e.id)), r = e.list.filter((e) => n.has(e.id));
	return e.list = e.list.filter((e) => !n.has(e.id)), r.length ? (e.changed({
		type: "clear",
		entries: r
	}), e.post({
		type: "clear",
		ids: [...n]
	}), e.config.onHistoryClear?.(), r.length) : 0;
}
function fe(e) {
	e.clock().clearTimeout(e.write), e.clock().clearTimeout(e.prune), e.channel?.close(), e.channel = void 0, e.listeners.clear();
}
function pe(e, t) {
	let n = e.list.findIndex((e) => e.id === t.id);
	for (n >= 0 && e.list.splice(n, 1), e.list.push(t); e.list.length > e.config.maxEntries;) {
		let t = e.list.shift();
		e.config.onEvict?.(t, "capacity");
	}
	e.persist();
}
function me(e, t, n) {
	let r = e.list.filter((e) => t.includes(e.id) && e.read !== n);
	if (!r.length) return 0;
	for (let e of r) e.read = n;
	return e.changed({
		type: "update",
		entries: r
	}), e.config.onReadStateChange?.(r.map((e) => e.id), n), e.post({
		type: n ? "read" : "unread",
		ids: r.map((e) => e.id)
	}), r.length;
}
function he(e, t) {
	e.persist(), e.emit(t);
}
function ge(e, t) {
	for (let n of e.listeners) try {
		n(t);
	} catch (e) {
		f("WT-W011", `a history listener failed (${String(e)}).`);
	}
	e.config.onUnreadCountChange?.(e.unreadCount);
}
function _e(e) {
	let { ttlMs: t } = e.config;
	if (t <= 0) return;
	let n = e.clock().now() - t, r = e.list.filter((e) => e.dismissedAt < n);
	if (r.length) {
		e.list = e.list.filter((e) => e.dismissedAt >= n);
		for (let t of r) e.config.onEvict?.(t, "ttl");
		e.changed({
			type: "remove",
			entries: r
		});
	}
}
function ve(e) {
	e.clock().clearTimeout(e.prune), e.config.ttlMs <= 0 || e.config.pruneIntervalMs <= 0 || (e.prune = e.clock().setTimeout(() => {
		e.expire(), e.schedulePrune();
	}, e.config.pruneIntervalMs));
}
// packages/components/dist/components/toast/toast-history-persistence.js
function ye(e) {
	let { storage: t } = e.config;
	try {
		if (t === "local") return globalThis.localStorage;
		if (t === "session") return globalThis.sessionStorage;
	} catch (t) {
		e.config.onStorageError?.(t);
	}
}
function be(e) {
	let { storage: t, writeDebounceMs: n } = e.config;
	t !== "memory" && e.config.enabled && (e.clock().clearTimeout(e.write), e.write = e.clock().setTimeout(() => {
		let n = e.list.filter((e) => !e.sensitive).map((e) => ({ ...e }));
		try {
			if (typeof t == "object") {
				let r = t.save(n);
				r instanceof Promise && r.catch((t) => e.config.onStorageError?.(t));
			} else e.storageObject()?.setItem(e.config.storageKey, JSON.stringify({
				schemaVersion: 1,
				entries: n
			}));
		} catch (t) {
			e.config.onStorageError?.(t);
		}
	}, n));
}
function xe(e, t, n) {
	let r = t;
	if (n !== 1) {
		if (!e.config.migrate) {
			e.config.onStorageError?.(/* @__PURE__ */ Error(`unknown history schema ${n}`));
			return;
		}
		r = e.config.migrate(t, n);
	}
	let i = new Set(e.list.map((e) => e.id));
	e.list = [...r.filter((e) => !i.has(e.id)), ...e.list].slice(-e.config.maxEntries), e.expire(), e.emit({
		type: "add",
		entries: r
	});
}
function Se(e) {
	let { storage: t } = e.config;
	if (t === "memory") return;
	let n = (t, n) => xe(e, t, n);
	try {
		if (typeof t == "object") {
			let r = t.load();
			if (!(r instanceof Promise)) return n(r, 1);
			let i = !1, a = e.clock().setTimeout(() => {
				i = !0, e.config.onStorageError?.(/* @__PURE__ */ Error("history load timed out"));
			}, e.config.loadTimeoutMs);
			r.then((t) => {
				e.clock().clearTimeout(a), i || n(t, 1);
			}, (t) => {
				e.clock().clearTimeout(a), e.config.onStorageError?.(t);
			});
			return;
		}
		let r = e.storageObject()?.getItem(e.config.storageKey);
		if (!r) return;
		let i = JSON.parse(r);
		n(i.entries ?? [], i.schemaVersion ?? 0);
	} catch (t) {
		e.config.onStorageError?.(t);
	}
}
function Ce(e) {
	let { sync: t } = e.config;
	e.config.enabled && t.enabled && typeof BroadcastChannel == "function" ? e.channel || (e.channel = new BroadcastChannel(t.channelName), e.channel.onmessage = (t) => e.receive(t.data)) : (e.channel?.close(), e.channel = void 0);
}
function we(e, t) {
	e.config.sync.dismiss && e.post({
		type: "dismiss",
		ids: [t]
	});
}
function Te(e, t) {
	e.channel && e.channel.postMessage({
		...t,
		tabId: e.tabId,
		clock: e.clock().now() * 1e3 + e.ticks++ % 1e3
	});
}
function Ee(e, t) {
	if (!t || t.tabId === e.tabId) return;
	let { sync: n } = e.config;
	n.onSyncMessage?.(t);
	let r = t.ids ?? [];
	if (t.type === "dismiss") for (let t of r) e.remoteDismiss?.(t);
	else if (t.type === "add") for (let r of t.entries ?? []) {
		let t = e.list.find((e) => e.id === r.id);
		if (t) {
			n.onSyncConflict?.(t, r);
			let i = typeof n.conflictStrategy == "function" ? n.conflictStrategy(t, r) : r.dismissedAt >= t.dismissedAt ? r : t;
			e.insert({ ...i });
		} else e.insert({ ...r });
		e.emit({
			type: "add",
			entries: [r]
		});
	}
	else if (t.type === "read" || t.type === "unread") {
		let n = t.type === "read", i = e.list.filter((e) => r.includes(e.id) && e.read !== n);
		for (let e of i) e.read = n;
		i.length && e.changed({
			type: "update",
			entries: i
		});
	} else if (t.type === "remove" || t.type === "clear") {
		let n = e.list.filter((e) => r.includes(e.id));
		e.list = e.list.filter((e) => !r.includes(e.id)), n.length && e.changed({
			type: t.type,
			entries: n
		});
	}
}
// packages/components/dist/components/toast/toast-history.js
var h = class {
	clock;
	config = {
		...r,
		sync: { ...r.sync }
	};
	list = [];
	listeners = /* @__PURE__ */ new Set();
	write;
	prune;
	channel;
	tabId = Math.random().toString(36).slice(2);
	ticks = 0;
	remoteDismiss;
	constructor(e) {
		this.clock = e;
	}
	get enabled() {
		return te(a(this));
	}
	configure(e) {
		ne(a(this), e);
	}
	onRemoteDismiss(e) {
		re(a(this), e);
	}
	get(e = {}) {
		return ie(a(this), e);
	}
	getEntry(e) {
		return ae(a(this), e);
	}
	get unreadCount() {
		return p(a(this));
	}
	subscribe(e) {
		return m(a(this), e);
	}
	record(e, t, n = {}) {
		return oe(a(this), e, t, n);
	}
	markRead(e) {
		return se(a(this), e);
	}
	markUnread(e) {
		return ce(a(this), e);
	}
	markAllRead() {
		return le(a(this));
	}
	remove(e) {
		return ue(a(this), e);
	}
	clear(e) {
		return de(a(this), e);
	}
	destroy() {
		fe(a(this));
	}
	insert(e) {
		pe(a(this), e);
	}
	setRead(e, t) {
		return me(a(this), e, t);
	}
	changed(e) {
		he(a(this), e);
	}
	emit(e) {
		ge(a(this), e);
	}
	expire() {
		_e(a(this));
	}
	schedulePrune() {
		ve(a(this));
	}
	storageObject() {
		return ye(a(this));
	}
	persist() {
		be(a(this));
	}
	hydrate() {
		Se(a(this));
	}
	connect() {
		Ce(a(this));
	}
	broadcastDismiss(e) {
		we(a(this), e);
	}
	post(e) {
		Te(a(this), e);
	}
	receive(e) {
		Ee(a(this), e);
	}
}, g = [
	"a",
	"b",
	"strong",
	"i",
	"em",
	"u",
	"s",
	"small",
	"code",
	"kbd",
	"br",
	"p",
	"span",
	"ul",
	"ol",
	"li",
	"sub",
	"sup"
], _ = [
	"href",
	"title",
	"lang",
	"dir"
], v = [
	"http",
	"https",
	"mailto",
	"tel"
], De = /* @__PURE__ */ new Set([
	"script",
	"style",
	"iframe",
	"object",
	"embed",
	"template",
	"noscript",
	"svg",
	"math",
	"link",
	"meta",
	"base"
]);
function y(e, t = v) {
	let n = e.replace(/[\u0000- \u007f-\u009f]/g, "");
	if (!n) return !1;
	let r = /^([a-z][a-z0-9+.-]*):/i.exec(n);
	return !r || t.includes(r[1].toLowerCase());
}
var b = /* @__PURE__ */ new Map();
function Oe(e) {
	if (!e) return null;
	if (b.has(e)) return b.get(e) ?? null;
	let t = globalThis.trustedTypes, n = null;
	try {
		n = t?.createPolicy(e, { createHTML: (e) => e }) ?? null;
	} catch {
		n = null;
	}
	return b.set(e, n), n;
}
function x(e, t, n, r, i, a) {
	for (let o of Array.from(e.attributes)) {
		let e = o.name.toLowerCase();
		r.has(e) && !e.startsWith("on") && (e !== "href" || y(o.value, i)) ? t.setAttribute(e, o.value) : a.push(`${n}[${e}]`);
	}
	n === "a" && t.hasAttribute("href") && t.setAttribute("rel", "noopener noreferrer");
}
function S(e, t = {}, n = document) {
	let r = new Set(t.allowedTags ?? g), i = new Set(t.allowedAttributes ?? _), a = t.allowedSchemes ?? v, o = [], s = Oe(t.trustedTypesPolicyName), c = new DOMParser().parseFromString(s ? s.createHTML(e) : e, "text/html"), l = n.createElement("span"), u = (e, t) => {
		for (let s of Array.from(e.childNodes)) {
			if (s.nodeType === 3) {
				t.appendChild(n.createTextNode(s.textContent ?? ""));
				continue;
			}
			if (s.nodeType !== 1) continue;
			let e = s, c = e.localName;
			if (De.has(c)) {
				o.push(`<${c}>`);
				continue;
			}
			if (!r.has(c)) {
				o.push(`<${c}>`), u(e, t);
				continue;
			}
			let l = n.createElement(c);
			x(e, l, c, i, a, o), u(e, l), t.appendChild(l);
		}
	};
	return u(c.body, l), {
		node: l,
		removed: o
	};
}
// packages/components/dist/components/toast/toast-i18n.js
function C(e, t = {}) {
	return {
		number: (t, n) => new Intl.NumberFormat(e, n).format(t),
		currency: (t, n, r) => new Intl.NumberFormat(e, {
			style: "currency",
			currency: n,
			...r
		}).format(t),
		date: (t, n = { dateStyle: "medium" }) => new Intl.DateTimeFormat(e, n).format(t),
		list: (t, n) => new Intl.ListFormat(e, n).format(t),
		unit: (t, n, r) => new Intl.NumberFormat(e, {
			style: "unit",
			unit: n,
			...r
		}).format(t),
		relativeTime: (t, n = {}) => T(t, n.now ?? Date.now(), e, n.style, n.justNow),
		...t
	};
}
var w = [
	["year", 31536e3],
	["month", 2592e3],
	["day", 86400],
	["hour", 3600],
	["minute", 60],
	["second", 1]
];
function T(e, t, n, r = "long", i = "just now") {
	let a = Math.round((Number(e) - t) / 1e3);
	if (Math.abs(a) < 5) return i;
	let o = new Intl.RelativeTimeFormat(n, {
		numeric: "auto",
		style: r
	});
	for (let [e, t] of w) if (Math.abs(a) >= t || e === "second") return o.format(Math.trunc(a / t), e);
	return i;
}
var E = /[぀-ヿ㐀-䶿一-鿿가-힯]/gu, ke = {
	wpm: 200,
	cps: 7
};
function Ae(e, t = {}) {
	let { wpm: n, cps: r } = {
		...ke,
		...t
	}, i = e.match(E)?.length ?? 0, a = e.replace(E, " ").split(/\s+/).filter(Boolean).length;
	return Math.round(a / n * 6e4 + i / r * 1e3);
}
var je = /^[\s←→↩↪↶↷➜➔➡⬅»«›‹▶◀⇒⇐]+$/u;
function Me(e, t, n, r) {
	return !r || e === "never" ? !1 : e === "always" ? !0 : n === void 0 ? typeof t == "string" && je.test(t) : n;
}
// packages/components/dist/components/toast/toast-announce.js
var D = {
	minAnnounceGap: 0,
	batchThreshold: 0,
	batchTemplate: "{count} new notifications",
	severityPrefix: !1,
	severityLabels: {
		info: "Information",
		success: "Success",
		warning: "Warning",
		error: "Error",
		loading: "Loading"
	}
};
function O(e, t = D) {
	if (e.announceText) return e.announceText;
	let n = (e) => typeof e == "string" ? e : e?.textContent ?? "", r = t.severityPrefix ? t.severityLabels[e.type] : void 0, i = [n(e.message), n(e.description)].filter(Boolean);
	return `${r ? `${r}: ` : ""}${i.join(". ")}`.trim();
}
var k = class {
	clock;
	config = {
		...D,
		severityLabels: { ...D.severityLabels }
	};
	queue = [];
	sinks = /* @__PURE__ */ new Set();
	lastWrite = -1e400;
	timer;
	constructor(e) {
		this.clock = e;
	}
	configure(e) {
		let { severityLabels: t, ...n } = e;
		Object.assign(this.config, n), t && Object.assign(this.config.severityLabels, t);
	}
	subscribe(e) {
		return this.sinks.add(e), () => this.sinks.delete(e);
	}
	get pending() {
		return this.queue.length;
	}
	announce(e, t = "polite", n) {
		e && (this.queue.push({
			text: e,
			politeness: t,
			at: this.clock().now(),
			toastId: n
		}), this.drain());
	}
	flush() {
		for (this.clock().clearTimeout(this.timer), this.timer = void 0; this.queue.length;) this.write();
	}
	write() {
		let { batchThreshold: e, batchTemplate: t } = this.config;
		this.queue.sort((e, t) => Number(t.politeness === "assertive") - Number(e.politeness === "assertive"));
		let n = this.queue.filter((e) => e.politeness === "polite"), r;
		e > 0 && this.queue.length > e && n.length > 1 ? this.queue[0].politeness === "assertive" ? r = this.queue.shift() : (r = {
			text: t.replace("{count}", String(n.length)),
			politeness: "polite",
			at: this.clock().now()
		}, this.queue = this.queue.filter((e) => e.politeness !== "polite")) : r = this.queue.shift(), this.lastWrite = this.clock().now(), this.config.onAnnounce?.(r);
		for (let e of this.sinks) e(r);
	}
	drain() {
		if (this.timer !== void 0) return;
		let e = this.lastWrite + this.config.minAnnounceGap - this.clock().now();
		e <= 0 ? (this.write(), this.queue.length && this.schedule()) : this.schedule(e);
	}
	schedule(e = this.config.minAnnounceGap) {
		this.timer === void 0 && (this.timer = this.clock().setTimeout(() => {
			this.timer = void 0, this.queue.length && this.write(), this.queue.length && this.schedule();
		}, Math.max(0, e)));
	}
};
function A(e) {
	let t = [];
	return {
		entries: t,
		flush() {
			return e.announcer.flush(), t;
		},
		clear() {
			t.length = 0;
		},
		stop: e.announcer.subscribe((e) => t.push(e))
	};
}
function Ne(e) {
	let t = A(e);
	return {
		records: t.entries,
		stopCapture: () => t.stop(),
		clear: () => t.clear()
	};
}
// packages/components/dist/components/toast/toast-native.js
var Pe = {
	enabled: !1,
	when: "hidden",
	dedupeAcrossTabs: !0,
	fallback: "toast"
}, j = () => globalThis.Notification;
function M() {
	return j()?.permission ?? "unsupported";
}
async function Fe() {
	let e = j();
	return e ? e.requestPermission() : "unsupported";
}
function N() {
	return {
		supported: j() !== void 0,
		permission: M(),
		hidden: typeof document < "u" && document.hidden
	};
}
var P = /* @__PURE__ */ new Map(), F;
function Ie() {
	F || typeof BroadcastChannel != "function" || (F = new BroadcastChannel("war-toast-native"), F.onmessage = (e) => {
		P.set(e.data.tag, Date.now());
	});
}
function Le(e, t) {
	if (!t.enabled || t.filter && !t.filter(e)) return "skipped";
	let n = N();
	if (t.when === "hidden" && !n.hidden) return "skipped";
	if (!n.supported || n.permission !== "granted") return "fallback";
	let r = `war-toast:${e.id}`;
	if (t.dedupeAcrossTabs) {
		Ie();
		let e = P.get(r);
		if (e !== void 0 && Date.now() - e < 3e3) return "skipped";
		P.set(r, Date.now()), F?.postMessage({ tag: r });
	}
	let a = new (j())(i(e.message) ?? "", {
		body: i(e.description),
		tag: r
	});
	return a.onclick = () => {
		globalThis.focus?.(), a.close(), t.onNativeNotificationClick?.(e);
	}, "sent";
}
// packages/components/dist/components/toast/toast-registry.js
var I = /* @__PURE__ */ new Map();
function Re(e, t) {
	L.includes(e) ? f("WT-W012", `"${e}" is a built-in type and cannot be replaced.`) : I.set(e, Object.freeze({ ...t }));
}
function ze(e) {
	return I.delete(e);
}
function Be() {
	return [...I.keys()];
}
function Ve(e) {
	return e ? Object.entries(e).filter(([, e]) => !/[;{}]/.test(e)).map(([e, t]) => `${e === "tone" ? "--tone" : e.startsWith("--") ? e : `--${e}`}:${t}`).join(";") : "";
}
var L = [
	"neutral",
	"info",
	"success",
	"warning",
	"error",
	"loading"
];
function R(e) {
	return e == null || Number.isNaN(e) ? e === null ? null : void 0 : Math.min(100, Math.max(0, e));
}
var z = /* @__PURE__ */ new Set();
function B(e) {
	if (e == null || e === "") return "neutral";
	let t = typeof e == "string" ? e : "";
	return L.find((e) => e === t.toLowerCase()) || (I.has(t) ? t : (z.has(t || typeof e) || (z.add(t || typeof e), f("WT-W001", `Unknown toast type "${t || typeof e}"; using "neutral".`)), "neutral"));
}
var V = /* @__PURE__ */ new Map();
function He(e, t) {
	V.set(e, t);
}
function Ue(e) {
	return V.delete(e);
}
function We(e) {
	return V.get(e);
}
var Ge = {
	defaultDuration: 4e3,
	durationByType: {},
	maxVisible: 5,
	queueOverflow: "queue",
	dedupeWindow: 5e3,
	groupThreshold: 0,
	hookTimeout: 3e3,
	enterDuration: 150,
	exitDuration: 150,
	bufferBeforeMount: !0,
	minDuration: 0,
	maxDuration: 0,
	readingSpeed: 0,
	durationScale: 1,
	actionDuration: "none",
	timerStart: "visible",
	bypassPriority: 1e400,
	maxQueued: 1e400,
	maxMessageLength: 0,
	normalizeText: !0,
	debugTiming: !1,
	contentMode: "text",
	allowedUrlSchemes: v,
	reducedMotion: "never",
	reducedMotionDurationMultiplier: 1
}, Ke = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;
function H(e, t) {
	if (typeof e != "string") return e;
	let n = t.normalizeText ? e.replace(Ke, "") : e, r = t.maxMessageLength;
	return r > 0 && n.length > r && (n = `${[...n].slice(0, Math.max(0, r - 1)).join("")}…`), n;
}
function qe(e) {
	return ["click", "escape"].includes(e) ? "user" : [
		"timeout",
		"user",
		"action",
		"swipe",
		"synced",
		"native-fallback"
	].includes(e) ? e : "programmatic";
}
var U = /* @__PURE__ */ new Map(), Je = {
	now: () => Date.now(),
	setTimeout: (e, t) => setTimeout(e, t),
	clearTimeout: (e) => clearTimeout(e)
}, W = /* @__PURE__ */ new Map(), G = 0;
function Ye() {
	return G += 1, G;
}
function K(e) {
	return e === void 0 ? [] : Object.freeze(typeof e == "string" ? [e] : [...e]);
}
// packages/components/dist/components/toast/toast-store-host.js
function q(e) {
	return e;
}
// packages/components/dist/components/toast/toast-store-history.js
function Xe(e, t) {
	if (!t) return;
	let { minIntervalMs: n, maxBatch: r, summaryTemplate: i, ...a } = t;
	e.announcer.configure({
		...a,
		...n !== void 0 && { minAnnounceGap: n },
		...r !== void 0 && { batchThreshold: r },
		...i !== void 0 && { batchTemplate: i }
	});
}
function Ze(e, t, n = "polite") {
	e.announcer.announce(t, n);
}
function Qe(e, t) {
	return e.history.get(t);
}
function $e(e, t) {
	return e.history.getEntry(t);
}
function et(e, t) {
	return e.history.subscribe(t);
}
function tt(e) {
	return e.history.unreadCount;
}
function nt(e, t) {
	return e.history.markRead(t);
}
function rt(e, t) {
	return e.history.markUnread(t);
}
function it(e) {
	return e.history.markAllRead();
}
function at(e, t) {
	return e.history.clear(t);
}
function ot(e, t) {
	return e.history.remove(t);
}
function st(e, t) {
	let n = t.snapshot, r = n.politeness ?? (n.type === "error" ? "assertive" : "polite");
	e.announcer.announce(O({
		...n,
		announceText: t.options.announceText
	}, e.announcer.config), r, n.id);
}
function ct(e) {
	let t = e.config.restore;
	if (t) return {
		enabled: !0,
		storage: "memory",
		storageKey: `war-toast-restore:${e.id}`,
		maxAgeMs: 0,
		all: !1,
		...t === !0 ? {} : t
	};
}
function lt(e, t) {
	try {
		if (t.storage === "session") return globalThis.sessionStorage;
		if (t.storage === "local") return globalThis.localStorage;
	} catch {}
	return {
		getItem: (e) => U.get(e) ?? null,
		setItem: (e, t) => void U.set(e, t)
	};
}
function ut(e) {
	let t = e.restoreConfig();
	if (!t?.enabled || e.leaving) return;
	let n = [];
	for (let r of e.items.values()) {
		if (!t.all && !r.options.restore && !r.options.persistent || r.options.sensitive) continue;
		let a = e.getRemaining(r.snapshot.id) ?? r.remaining;
		n.push({
			id: r.snapshot.id,
			message: i(r.snapshot.message) ?? "",
			description: i(r.snapshot.description),
			type: r.snapshot.type,
			remaining: Number.isFinite(a) ? a : null,
			savedAt: e.clock.now()
		});
	}
	try {
		e.restoreStore(t).setItem(t.storageKey, JSON.stringify(n));
	} catch (e) {
		f("WT-W011", `could not save toasts (${String(e)}).`);
	}
}
function dt(e) {
	let t = e.restoreConfig();
	if (!t?.enabled || e.restored) return 0;
	e.restored = !0;
	let n = [];
	try {
		n = JSON.parse(e.restoreStore(t).getItem(t.storageKey) ?? "[]");
	} catch {
		n = [];
	}
	let r = 0, i = e.clock.now();
	for (let a of n) {
		let n = i - a.savedAt;
		if (t.maxAgeMs > 0 && n > t.maxAgeMs) continue;
		let o = a.remaining === null ? 1e400 : a.remaining - n;
		o <= 0 || e.items.has(a.id) || (e.show(a.message, {
			id: a.id,
			type: a.type,
			description: a.description,
			duration: Number.isFinite(o) ? o : 0,
			restore: !0
		}), t.onToastRestore?.(a), r++);
	}
	return r;
}
function ft(e, t, n, r) {
	let i = e.config.notificationBridge;
	if (!n.native || !i?.enabled) return;
	let a = {
		...Pe,
		...i
	};
	Le(t, a) === "fallback" && a.fallback === "history-only" && e.remove(r, { reason: "native-fallback" });
}
// packages/components/dist/components/toast/toast-store-security.js
function pt(e, t) {
	return e.securityListeners.add(t), () => e.securityListeners.delete(t);
}
function mt(e, t, n, r) {
	for (let i of e.securityListeners) try {
		i({
			type: t,
			detail: n,
			id: r
		});
	} catch (e) {
		f("WT-W011", `a security listener failed (${String(e)}).`);
	}
}
function ht(e, t, n) {
	if ((n.contentMode ?? e.config.contentMode) !== "html" || typeof t != "string") return t;
	let r = n.sanitize === void 0 ? e.config.sanitize : n.sanitize;
	if (r === null) return e.secure("sanitize-missing", t, n.id), f("WT-W004", "html mode needs a sanitizer; showing text."), t;
	try {
		let i = t;
		if (r) {
			let e = r(t);
			if (typeof e != "string") {
				if (!(e instanceof Node)) throw TypeError("a sanitizer returns a string or a Node");
				return e;
			}
			i = e;
		}
		let { node: a, removed: o } = S(i, {
			trustedTypesPolicyName: e.config.trustedTypesPolicyName,
			allowedSchemes: e.config.allowedUrlSchemes
		});
		return o.length && e.secure("sanitized", o, n.id), a;
	} catch (r) {
		return e.secure("sanitize-error", r, n.id), e.config.onSanitizeError?.(r), f("WT-W010", `the sanitizer failed (${String(r)}); showing text.`), t;
	}
}
function gt(e, t) {
	t.style && f("WT-S001", "the \"style\" option writes inline styles."), t.contentMode === "html" && t.sanitize && f("WT-S002", "a custom sanitizer is in use.");
	for (let e of [t.action, ...t.actions ?? []]) e?.href?.toLowerCase().startsWith("http:") && f("WT-S003", `the action link "${e.href}" is not https.`);
}
function _t(e, t) {
	if (t.render) return t.render;
	let n = t.template;
	if (typeof n == "function") return n;
	if (typeof n == "string") {
		let e = V.get(n);
		return e || f("WT-W006", `no template named \"${n}\".`), e;
	}
}
function vt(e, t) {
	let n = (n) => !n?.href || y(n.href, e.config.allowedUrlSchemes) ? n : (e.secure("blocked-url", n.href, t.id), f("WT-W005", `blocked the action link \"${n.href}\".`), {
		...n,
		href: void 0
	});
	if (!t.action && !t.actions) return t;
	let r = { ...t };
	return t.action && (r.action = n(t.action)), t.actions && (r.actions = t.actions.map((e) => n(e))), r;
}
function yt(e) {
	return e.config.clock ?? Je;
}
function bt(e) {
	return C(e.config.locale ?? "en", e.config.formatters);
}
function xt(e) {
	let t = e.testMode();
	if (t && t.reducedMotion !== "system") return t.reducedMotion;
	let n = e.config.reducedMotion;
	return n === "always" || n !== "never" && typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function St(e, t) {
	return e.traces.get(t) ?? [];
}
function Ct(e) {
	let t = e.config.testMode;
	if (t) return {
		animations: "instant",
		reducedMotion: "system",
		...t === !0 ? {} : t
	};
}
function wt(e, t) {
	let n = e.testMode();
	return n && n.animations !== "normal" || e.isReducedMotion() ? 0 : t;
}
function Tt(e) {
	let t = 0, n = [];
	for (let r of e.items.values()) t += [
		r.timer,
		r.phase,
		r.expiry
	].filter((e) => e !== void 0).length, n.push({
		id: r.snapshot.id,
		state: r.snapshot.state,
		type: r.snapshot.type,
		pauseReasons: [...r.paused],
		remaining: e.getRemaining(r.snapshot.id)
	});
	return {
		id: e.id,
		toasts: n,
		queued: n.filter((e) => e.state === "queued").length,
		timers: t,
		historyEntries: e.history.get().length,
		announcementsPending: e.announcer.pending
	};
}
function Et(e, t, n) {
	e.config.onTimer?.({
		type: t,
		id: n.snapshot.id,
		remaining: n.remaining,
		at: e.clock.now()
	});
}
function Dt(e, t) {
	Object.assign(e.config, t), t.history !== void 0 && e.history.configure(t.history), e.applyAnnounce(t.announce), t.restore && e.restoreToasts(), e.promote();
}
function Ot(e) {
	return e.mounts++, e.promote(), () => {
		e.mounts--;
	};
}
// packages/components/dist/components/toast/toast-deprecations.js
var J = [
	{
		code: "WT-D001",
		old: "timeout",
		replacement: "duration",
		since: "0.9.0",
		removeIn: "1.0.0"
	},
	{
		code: "WT-D002",
		old: "closable",
		replacement: "closeButton",
		since: "0.9.0",
		removeIn: "1.0.0",
		convert: (e) => e ? "always" : "never"
	},
	{
		code: "WT-D003",
		old: "sticky",
		replacement: "persistent",
		since: "0.9.0",
		removeIn: "1.0.0"
	},
	{
		code: "WT-D004",
		old: "onClose",
		replacement: "onRemoved",
		since: "0.9.0",
		removeIn: "1.0.0"
	},
	{
		code: "WT-D005",
		old: "kind",
		replacement: "type",
		since: "0.9.0",
		removeIn: "1.0.0"
	}
];
function Y(e, t = (e) => f(e.code, `"${e.old}" is deprecated since ${e.since}; use "${e.replacement}". It is removed in ${e.removeIn}.`)) {
	let n = { ...e }, r = [];
	for (let e of J) {
		if (!(e.old in n)) continue;
		let i = n[e.old];
		delete n[e.old], e.replacement in n || (n[e.replacement] = e.convert ? e.convert(i) : i), r.push(e), t(e);
	}
	return {
		options: n,
		deprecated: r
	};
}
function kt() {
	return J.map((e) => ({
		from: e.old,
		to: e.replacement,
		since: e.since,
		removeIn: e.removeIn,
		code: e.code
	}));
}
function At(e, t) {
	let n = 0, r = "";
	for (let i = t; i < e.length; i++) {
		let t = e[i];
		if (r) t === "\\" ? i++ : t === r && (r = "");
		else if (t === "\"" || t === "'" || t === "`") r = t;
		else if (t === "(") n++;
		else if (t === ")" && --n === 0) return i + 1;
	}
	return e.length;
}
function jt(e) {
	let t = 0, n = "", r = 0, i = /\btoast(?:\.(?:info|success|warning|error|loading|promise))?\(/g;
	for (let a = i.exec(e); a; a = i.exec(e)) {
		let o = a.index + a[0].length - 1, s = At(e, o), c = e.slice(o, s);
		for (let e of J) {
			let n = RegExp(`(\\{|,)(\\s*)${e.old}(\\s*:)`, "g");
			c = c.replace(n, (n, r, i, a) => (t++, `${r}${i}${e.replacement}${a}`));
		}
		n += e.slice(r, o) + c, r = s, i.lastIndex = s;
	}
	return {
		code: n + e.slice(r),
		changes: t
	};
}
// packages/components/dist/components/toast/toast-store-snapshot.js
function Mt(e, t, n, r, i, a) {
	return {
		id: t,
		message: n,
		description: r.description,
		iconMirror: r.iconMirror,
		iconDirectional: r.iconDirectional,
		contentDir: r.contentDir,
		chromeDir: r.chromeDir,
		writingMode: r.writingMode,
		textOrientation: r.textOrientation,
		timestamp: r.timestamp === void 0 ? void 0 : Number(r.timestamp),
		showRelativeTime: r.showRelativeTime,
		relativeTimeStyle: r.relativeTimeStyle,
		render: e.rendererFor(r),
		headless: r.headless,
		renderActions: r.renderActions,
		header: r.header,
		footer: r.footer,
		type: i,
		state: "queued",
		duration: e.durationFor(i, r, n),
		icon: r.icon ?? a?.icon,
		action: r.action,
		actions: r.actions,
		data: r.data
	};
}
function Nt(e, t, n, r, i, a) {
	return Object.freeze({
		...Mt(e, t, n, r, i, a),
		input: r.input,
		closeButton: r.closeButton,
		dismissOnClick: r.dismissOnClick,
		politeness: r.politeness ?? a?.politeness,
		role: r.role,
		closeLabel: r.closeLabel,
		variant: r.variant,
		titleTag: r.titleTag,
		avatar: r.avatar,
		lines: r.lines,
		expandable: r.expandable,
		progressValue: R(r.progressValue),
		dir: r.dir,
		lang: r.lang,
		className: r.className,
		style: [Ve(a?.tokens), r.style].filter(Boolean).join(";") || void 0,
		groups: K(r.group),
		groupId: r.groupId,
		persist: r.persist,
		routeScope: r.routeScope,
		namespace: r.namespace,
		priority: r.priority ?? 0,
		count: 1
	});
}
function Pt(e, t, n, r, i, a) {
	return {
		...n,
		type: a,
		message: r.message ?? n.message,
		description: "description" in r ? r.description : n.description,
		icon: "icon" in r ? r.icon : n.icon,
		action: "action" in r ? r.action : n.action,
		groups: "group" in r ? K(r.group) : n.groups,
		groupId: "groupId" in r ? r.groupId : n.groupId,
		persist: "persist" in r ? r.persist : n.persist,
		routeScope: "routeScope" in r ? r.routeScope : n.routeScope,
		namespace: "namespace" in r ? r.namespace : n.namespace,
		priority: r.priority ?? n.priority,
		actions: "actions" in r ? r.actions : n.actions,
		data: "data" in r ? r.data : n.data,
		iconMirror: r.iconMirror ?? n.iconMirror,
		iconDirectional: r.iconDirectional ?? n.iconDirectional,
		contentDir: r.contentDir ?? n.contentDir,
		chromeDir: r.chromeDir ?? n.chromeDir,
		writingMode: r.writingMode ?? n.writingMode,
		textOrientation: r.textOrientation ?? n.textOrientation,
		timestamp: "timestamp" in r ? r.timestamp === void 0 ? void 0 : Number(r.timestamp) : n.timestamp,
		showRelativeTime: r.showRelativeTime ?? n.showRelativeTime,
		relativeTimeStyle: r.relativeTimeStyle ?? n.relativeTimeStyle,
		render: "render" in r || "template" in r ? e.rendererFor(r) : n.render
	};
}
function Ft(e, t, n, r, i, a, o) {
	return {
		...Pt(e, t, n, r, i, a),
		headless: r.headless ?? n.headless,
		renderActions: r.renderActions ?? n.renderActions,
		header: "header" in r ? r.header : n.header,
		footer: "footer" in r ? r.footer : n.footer,
		input: "input" in r ? r.input : n.input,
		closeButton: r.closeButton ?? n.closeButton,
		dismissOnClick: r.dismissOnClick ?? n.dismissOnClick,
		politeness: r.politeness ?? n.politeness,
		role: r.role ?? n.role,
		closeLabel: r.closeLabel ?? n.closeLabel,
		variant: r.variant ?? n.variant,
		titleTag: r.titleTag ?? n.titleTag,
		avatar: "avatar" in r ? r.avatar : n.avatar,
		lines: "lines" in r ? r.lines : n.lines,
		expandable: r.expandable ?? n.expandable,
		progressValue: "progressValue" in r ? R(r.progressValue) : n.progressValue,
		dir: r.dir ?? n.dir,
		lang: r.lang ?? n.lang,
		className: r.className ?? n.className,
		style: r.style ?? n.style,
		duration: o ? e.durationFor(a, t.options, r.message ?? n.message) : n.duration
	};
}
// packages/components/dist/components/toast/toast-store-show.js
function It(e, t, n) {
	return e.config.compat && (n = Y(n, (t) => {
		f(t.code, `"${t.old}" is deprecated since ${t.since}; use "${t.replacement}".`), e.secure("deprecated", t.old, n.id);
	}).options), e.config.devWarnings && e.auditOptions(n), n = e.vetActions(n), t = e.prepare(H(t, e.config), n), n.description !== void 0 && (n = {
		...n,
		description: e.prepare(H(n.description, e.config), n)
	}), {
		message: t,
		options: n
	};
}
function Lt(e, t, n) {
	let r = n.id ? e.items.get(n.id) : void 0;
	if (r) return e.upsert(r, {
		...n,
		message: t
	}), r.handle;
	let i = n.id ? void 0 : e.duplicateOf(n);
	if (i) {
		let r = n.dedupeStrategy ?? "ignore";
		return r === "replace" && e.upsert(i, {
			...n,
			message: t
		}), r === "count" && (i.snapshot = Object.freeze({
			...i.snapshot,
			count: i.snapshot.count + 1
		}), e.restart(i), e.changed()), e.fire("deduplicated", i, i.snapshot.state, {
			dedupeKey: n.dedupeKey,
			strategy: r
		}), i.handle;
	}
}
function Rt(e, t, n, r, i, a) {
	let o = [...e.items.values()].filter((e) => e.snapshot.state === "queued");
	for (let t of o.slice(0, Math.max(0, o.length - e.config.maxQueued))) e.remove(t.snapshot.id, { reason: "overflow" });
	e.nativeBridge(r, i, t), e.saveRestorable();
	let { signal: s } = i;
	if (s) {
		let e = () => n.handle.dismiss({ reason: "aborted" });
		s.aborted ? e() : (s.addEventListener("abort", e, { once: !0 }), a.then(() => s.removeEventListener("abort", e)));
	}
	e.config.timerStart === "enqueued" && n.snapshot.state === "queued" && Number.isFinite(n.remaining) && (n.expiry = e.clock.setTimeout(() => {
		n.snapshot.state === "queued" && e.remove(t, { reason: "timeout" });
	}, n.remaining));
}
function zt(e, t, n = {}) {
	({message: t, options: n} = It(e, t, n));
	let r = Lt(e, t, n);
	if (r) return r;
	let i = n.id;
	for (; !i;) {
		let t = `toast-${Ye()}`;
		e.items.has(t) || (i = t);
	}
	let a = B(n.type), o = I.get(a), s, c = new Promise((e) => s = e), l = Nt(e, i, t, n, a, o);
	e.config.debugTiming && e.traces.set(i, e.lastTrace);
	let u = {
		snapshot: l,
		options: n,
		resolve: s,
		order: ++e.order,
		createdAt: e.clock.now(),
		startedAt: 0,
		remaining: l.duration,
		paused: new Set(e.pausedAll),
		handle: void 0
	}, d = i, f = () => e.items.get(d) === u ? u : void 0;
	return u.handle = {
		id: i,
		closed: c,
		get state() {
			return u.snapshot.state;
		},
		get count() {
			return u.snapshot.count;
		},
		update: (t) => f() ? e.update(d, t) : !1,
		dismiss: (t) => f() ? e.dismiss(d, t) : !1,
		isActive: () => f() !== void 0
	}, e.items.set(i, u), e.fire("queued", u, "queued"), e.changed(), e.promote(), Rt(e, i, u, l, n, c), u.handle;
}
function Bt(e, t, n) {
	let r = e.items.get(t);
	if (!r) return !1;
	n = e.vetActions({
		...n,
		id: t
	}), delete n.id;
	let i = {
		...r.options,
		...n
	};
	typeof n.message == "string" && (n = {
		...n,
		message: e.prepare(n.message, i)
	}), typeof n.description == "string" && (n = {
		...n,
		description: e.prepare(n.description, i)
	});
	let a = r.snapshot, o = n.type ? B(n.type) : a.type, s = n.duration !== void 0 || o !== a.type;
	r.options = {
		...r.options,
		...n
	};
	let c = Ft(e, r, a, n, i, o, s);
	return r.snapshot = Object.freeze(c), (n.timer === "reset" || s && n.timer !== "keep") && e.restart(r), e.fire("updated", r, c.state, { previous: a }), e.changed(), !0;
}
// packages/components/dist/components/toast/toast-store-control.js
function Vt(e, t, n = {}) {
	let r = e.items.get(t);
	if (!r) return !1;
	let i = {
		reason: n.reason ?? "api",
		data: n.data
	};
	if (r.snapshot.state === "exiting" || r.vetting) return !0;
	let a = r.options.beforeDismiss;
	return a ? (r.vetting = !0, e.runHook(r, a, i.reason, (n, a) => {
		r.vetting = !1, !a && n !== !1 && e.items.get(t) === r && e.exit(r, i);
	})) : e.exit(r, i), !0;
}
function Ht(e, t, n = {}) {
	let r = e.items.get(t);
	if (!r) return !1;
	let i = n.reason ?? r.close?.reason ?? "api";
	return r.options.beforeDismiss?.({
		toast: r.snapshot,
		reason: i,
		preventDefault: () => {}
	}), e.destroyItem(r, {
		reason: i,
		data: n.data ?? r.close?.data
	}), !0;
}
function Ut(e, t, n = {}) {
	return e.bulk(e.getAll({ group: t }), (t) => t.state === "queued" ? e.remove(t.id, { reason: n.reason ?? "group" }) : e.dismiss(t.id, { reason: n.reason ?? "group" }));
}
function Wt(e, t, n) {
	return e.getAll({ group: t }).filter((t) => e.update(t.id, n)).length;
}
function Gt(e, t = {}) {
	let { exclude: n, keepPersistent: r, queuedOnly: i, animate: a = !0 } = t, o = e.getAll().filter((e) => i && e.state !== "queued" || r && !Number.isFinite(e.duration) ? !1 : typeof n == "function" ? !n(e) : !n?.includes(e.id));
	return e.bulk(o, (t) => {
		let n = { reason: "dismiss-all" };
		return !a || t.state === "queued" ? e.remove(t.id, n) : e.dismiss(t.id, n);
	});
}
function Kt(e, t, n = "api") {
	t === void 0 && e.pausedAll.add(n);
	for (let r of e.targets(t)) r.paused.add(n), r.snapshot.state === "visible" && (e.stopTimer(r), e.timer("pause", r), e.move(r, "paused", "paused"));
}
function qt(e, t, n = "api") {
	t === void 0 && e.pausedAll.delete(n);
	for (let r of e.targets(t)) r.paused.delete(n), r.paused.size || r.snapshot.state !== "paused" || (e.move(r, "visible", "resumed"), e.startTimer(r, "resume"));
}
function Jt(e, t, n) {
	let r = e.items.get(t);
	if (!r || !Number.isFinite(r.remaining)) return !1;
	let i = r.timer !== void 0;
	return e.stopTimer(r), r.remaining += n, r.snapshot = Object.freeze({
		...r.snapshot,
		duration: r.snapshot.duration + n
	}), i && e.startTimer(r), e.changed(), !0;
}
function Yt(e, t) {
	return [...e.items.get(t)?.paused ?? []];
}
function Xt(e) {
	e.held = !0;
}
function Zt(e) {
	e.held = !1, e.promote();
}
function Qt(e, t) {
	let n = e.items.get(t);
	if (n) return n.timer === void 0 ? n.remaining : Math.max(0, n.remaining - (e.clock.now() - n.startedAt));
}
function $t(e, t) {
	return e.items.get(t)?.snapshot.state;
}
function en(e, t) {
	return e.items.has(t);
}
function tn(e, t = {}) {
	let n = [...e.items.values()].map((e) => e.snapshot), { group: r } = t;
	return r === void 0 ? n : n.filter((e) => e.groups.includes(r));
}
function nn(e, t) {
	return e.getAll().find(t);
}
function rn(e) {
	return e.queued().map((e) => e.snapshot);
}
function an(e) {
	return e.dirty && (e.dirty = !1, e.snapshot = Object.freeze(e.getAll())), e.snapshot;
}
function on(e, t) {
	return e.subscribers.add(t), () => e.subscribers.delete(t);
}
function sn(e, t, n) {
	let r = e.on(t, (e) => {
		r(), n(e);
	});
	return r;
}
function cn(e, t) {
	return e.on("removed", (e) => t({
		...e,
		reason: e.reason ?? "api"
	}));
}
function ln(e, t) {
	return e.on("action", (e) => t({
		...e,
		actionId: e.actionId ?? ""
	}));
}
function un(e, t, n) {
	let r = e.items.get(t);
	r && e.fire("action", r, r.snapshot.state, { actionId: n });
}
function dn(e, t, n) {
	let r = e.listeners.get(t) ?? /* @__PURE__ */ new Set();
	return e.listeners.set(t, r.add(n)), () => e.off(t, n);
}
function fn(e, t, n) {
	e.listeners.get(t)?.delete(n);
}
function pn(e) {
	e.leaving = !0;
	for (let t of [...e.items.values()]) e.remove(t.snapshot.id, { reason: "unmount" });
	e.listeners.clear(), e.subscribers.clear(), e.history.destroy(), e.announcer.flush(), W.delete(e.id);
}
function mn(e, t, n) {
	let r = e.blocked;
	e.blocked = !0;
	let i = 0;
	try {
		for (let e of t) n(e) && i++;
	} finally {
		e.blocked = r;
	}
	return e.promote(), i;
}
function hn(e, t) {
	if (t === void 0) return [...e.items.values()];
	let n = e.items.get(t);
	return n ? [n] : [];
}
// packages/components/dist/components/toast/toast-store-timers.js
function gn(e, t, n, r) {
	let i = (e, i) => {
		t.update({
			type: e,
			message: i,
			duration: r.duration,
			action: r.action
		}), n.finally?.();
	};
	e.then((e) => {
		let { success: t } = n;
		i("success", typeof t == "function" ? t(e) : t);
	}, (e) => {
		let { error: t, cancelled: r } = n;
		e?.name === "AbortError" ? i("neutral", r ?? "Cancelled") : i("error", typeof t == "function" ? t(e) : t);
	});
}
function _n(e, t, n, r = {}) {
	let { signal: i, cancellable: a, cancelLabel: o, ...s } = r, c = new AbortController(), l = () => c.abort();
	i?.aborted ? l() : i?.addEventListener("abort", l, { once: !0 });
	let u = typeof t == "function" ? t(c.signal) : t, d = new Promise((e, t) => {
		let n = () => t(new DOMException("The toast was cancelled", "AbortError"));
		c.signal.aborted ? n() : c.signal.addEventListener("abort", n, { once: !0 }), u.then(e, t);
	}), f = e.show(n.loading, {
		...s,
		type: "loading",
		action: a ? {
			id: "cancel",
			label: o ?? "Cancel",
			onClick: () => (l(), !1)
		} : s.action
	});
	return gn(d, f, n, s), {
		handle: f,
		unwrap: () => d
	};
}
function vn(e, t, n, r, i) {
	let { minDuration: a, maxDuration: o } = e.config;
	t *= n > 0 ? n : 1, i("scale", t);
	let s = e.config.reducedMotionDurationMultiplier;
	return s > 0 && s !== 1 && e.isReducedMotion() && (t *= s, i("reduced", t)), a > 0 && (t = Math.max(t, a)), o > 0 && (t = Math.min(t, o)), i("clamp", t), i("final", Math.round(t)), e.lastTrace = r, Math.round(t);
}
function yn(e, t, n, r) {
	let { duration: i } = n, { readingSpeed: a, actionDuration: o, durationScale: s } = e.config, c = [], l = (t, n) => {
		e.config.debugTiming && c.push({
			step: t,
			value: n
		});
	};
	l("requested", typeof i == "number" ? i : NaN);
	let u = e.config.durationByType[t] ?? I.get(t)?.duration ?? (t === "loading" ? 1e400 : e.config.defaultDuration);
	if (l("type", u), a > 0) {
		let e = [r, n.description].map((e) => typeof e == "string" ? e : e?.textContent ?? "").join(" ").split(/\s+/).filter(Boolean).length;
		u += Math.round(e * 6e4 / a), l("reading", u);
	}
	(n.action || n.actions?.length || n.input) && (o === "persistent" && (u = 1e400), o === "extend" && (u += 5e3), l("action", u));
	let d;
	if (n.persistent) d = 1e400;
	else if (i === "auto") {
		let t = [r, n.description].map((e) => typeof e == "string" ? e : e?.textContent ?? "").join(" "), i = n.lang ?? e.config.locale ?? "en", a = e.config.computeDuration ? e.config.computeDuration(t, i) : Ae(t, e.config.readingRates);
		d = Math.max(a + 1500, 2e3), l("reading", d);
	} else d = i ?? u;
	return (Number.isNaN(d) || d < 0) && (f("WT-W002", `invalid duration ${d}; using the default.`), d = u), d === 0 || !Number.isFinite(d) ? 1e400 : vn(e, d, s, c, l);
}
function bn(e, t, n, r) {
	e.clock.clearTimeout(t.phase), n <= 0 ? r() : t.phase = e.clock.setTimeout(r, n);
}
function xn(e, t, n = "start") {
	e.stopTimer(t), Number.isFinite(t.remaining) && (t.startedAt = e.clock.now(), e.timer(n, t), t.timer = e.clock.setTimeout(() => {
		t.timer = void 0, t.remaining = 0, e.timer("timeout", t), e.dismiss(t.snapshot.id, { reason: "timeout" });
	}, t.remaining));
}
function Sn(e, t) {
	t.timer !== void 0 && (e.clock.clearTimeout(t.timer), t.timer = void 0, t.remaining = Math.max(0, t.remaining - (e.clock.now() - t.startedAt)));
}
function Cn(e, t) {
	let n = t.snapshot.state === "visible";
	e.stopTimer(t), t.remaining = t.snapshot.duration, n && e.startTimer(t, "reset");
}
// packages/components/dist/components/toast/toast-store-queue.js
function wn(e, t) {
	if (!t.dedupeKey) return;
	let n = e.clock.now() - e.config.dedupeWindow;
	return [...e.items.values()].find((e) => e.options.dedupeKey === t.dedupeKey && e.snapshot.state !== "exiting" && e.createdAt >= n);
}
function Tn(e, t, n) {
	t.snapshot.state === "exiting" && (e.clock.clearTimeout(t.phase), t.close = void 0, e.move(t, "visible", "visible")), e.update(t.snapshot.id, n), n.resetTimer !== !1 && e.restart(t);
}
function En(e) {
	return [...e.items.values()].filter((e) => e.snapshot.state === "queued").sort((e, t) => t.snapshot.priority - e.snapshot.priority || e.order - t.order);
}
function Dn(e, t) {
	let n = e.config.groupThreshold;
	if (n <= 0) return t.length;
	let r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = e.snapshot.groupId;
		t !== void 0 && r.set(t, (r.get(t) ?? 0) + 1);
	}
	let i = 0, a = /* @__PURE__ */ new Set();
	for (let e of t) {
		let t = e.snapshot.groupId;
		if (t !== void 0 && (r.get(t) ?? 0) >= n) {
			if (a.has(t)) continue;
			a.add(t);
		}
		i += 1;
	}
	return i;
}
function On(e, t, n) {
	let r = e.config.groupThreshold, i = t.snapshot.groupId;
	return r <= 0 || i === void 0 ? !1 : n.filter((e) => e.snapshot.groupId === i).length + 1 > r - 1 && n.some((e) => e.snapshot.groupId === i);
}
function kn(e) {
	if (!(e.blocked || e.held || e.config.bufferBeforeMount && !e.mounts)) for (let t of e.queued()) {
		if (t.snapshot.state !== "queued" || t.vetting) continue;
		let n = [...e.items.values()].filter((e) => e.snapshot.state !== "queued"), r = n.filter((e) => e.snapshot.state === "exiting"), i = e.joinsGroupSlot(t, n), a = t.snapshot.priority >= e.config.bypassPriority || i;
		if (!a && e.slotCount(n) - e.slotCount(r) >= e.config.maxVisible) {
			if (e.config.queueOverflow === "drop-newest") {
				e.remove(t.snapshot.id, { reason: "overflow" });
				continue;
			}
			if (e.config.queueOverflow === "drop-oldest") {
				let t = n.find((e) => e.snapshot.state !== "exiting" && Number.isFinite(e.snapshot.duration));
				t && (e.remove(t.snapshot.id, { reason: "overflow" }), e.promote());
			}
			return;
		}
		if (!a && e.slotCount(n) >= e.config.maxVisible) return;
		e.enter(t);
	}
}
function X(e, t) {
	let n = () => {
		e.items.get(t.snapshot.id) === t && (t.expiry !== void 0 && (e.clock.clearTimeout(t.expiry), t.expiry = void 0, t.remaining = Math.max(0, t.remaining - (e.clock.now() - t.createdAt))), e.move(t, "entering", "entering"), t.options.onEnter?.(e.event("entering", t, "queued")), e.after(t, e.motionDelay(e.config.enterDuration), () => {
			e.move(t, "visible", "visible"), e.announceToast(t), t.options.onVisible?.(e.event("visible", t, "entering")), t.paused.size ? e.move(t, "paused", "paused") : e.startTimer(t);
		}));
	}, r = t.options.beforeShow;
	if (!r) return n();
	t.vetting = !0, e.runHook(t, r, void 0, (r, i) => {
		t.vetting = !1, i ? e.remove(t.snapshot.id, { reason: "cancelled" }) : (r && e.update(t.snapshot.id, r), n());
	});
}
function An(e, t, n, r, i) {
	let a = !1, o = !1, s = (t) => {
		o || (o = !0, e.clock.clearTimeout(l), i(t, a));
	}, c = (e) => {
		f("WT-W003", `a hook failed (${String(e)}); continuing.`), s(void 0);
	}, l = e.clock.setTimeout(() => c("timeout"), e.config.hookTimeout);
	try {
		let e = n({
			toast: t.snapshot,
			reason: r,
			preventDefault: () => {
				a = !0;
			}
		});
		e instanceof Promise ? e.then(s, c) : s(e);
	} catch (e) {
		c(e);
	}
}
function jn(e, t, n) {
	if (t.snapshot.state === "queued") return e.destroyItem(t, n);
	e.stopTimer(t), t.close = n, t.options.syncDismiss && n.reason !== "synced" && e.history.broadcastDismiss(t.snapshot.id);
	let r = t.snapshot.state;
	e.move(t, "exiting", "exiting", n.reason), t.options.onExit?.(e.event("exiting", t, r)), e.after(t, e.motionDelay(e.config.exitDuration), () => e.destroyItem(t, n));
}
function Mn(e, t, n) {
	e.stopTimer(t), e.clock.clearTimeout(t.phase), e.clock.clearTimeout(t.expiry);
	let r = t.snapshot.state;
	r !== "queued" && e.history.record(t.snapshot, qe(n.reason), {
		history: t.options.history,
		redact: t.options.historyRedact,
		sensitive: t.options.sensitive
	}), e.items.delete(t.snapshot.id), e.saveRestorable(), e.traces.delete(t.snapshot.id), e.move(t, "removed", "removed", n.reason), t.options.onRemoved?.(e.event("removed", t, r)), t.resolve(n), e.promote();
}
function Nn(e, t, n, r, i) {
	let a = t.snapshot.state;
	t.snapshot = Object.freeze({
		...t.snapshot,
		state: n
	}), e.fire(r, t, a, { reason: i }), e.changed();
}
function Pn(e, t, n, r, i = {}) {
	return {
		name: t,
		id: n.snapshot.id,
		from: r,
		to: n.snapshot.state,
		reason: n.close?.reason,
		timestamp: e.clock.now(),
		snapshot: n.snapshot,
		...i
	};
}
function Fn(e, t, n, r, i = {}) {
	for (let a of e.listeners.get(t) ?? []) try {
		a(e.event(t, n, r, i));
	} catch (e) {
		f("WT-W011", `a ${t} listener failed (${String(e)}).`);
	}
}
function In(e) {
	e.dirty = !0, e.notifying || (e.notifying = !0, queueMicrotask(() => {
		e.notifying = !1;
		for (let t of e.subscribers) t();
	}));
}
// packages/components/dist/components/toast/toast-store-class.js
var Ln = class {
	id;
	config;
	items = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Map();
	subscribers = /* @__PURE__ */ new Set();
	snapshot = Object.freeze([]);
	dirty = !1;
	notifying = !1;
	blocked = !1;
	mounts = 0;
	order = 0;
	pausedAll = /* @__PURE__ */ new Set();
	held = !1;
	constructor(e, t) {
		this.id = e, this.config = {
			...Ge,
			...t
		}, this.history = new h(() => this.clock), this.announcer = new k(() => this.clock), this.applyAnnounce(t.announce), this.history.onRemoteDismiss((e) => this.dismiss(e, { reason: "synced" })), t.history !== void 0 && this.history.configure(t.history), t.restore && this.restoreToasts();
	}
	history;
	announcer;
	applyAnnounce(e) {
		Xe(q(this), e);
	}
	announce(e, t = "polite") {
		Ze(q(this), e, t);
	}
	getHistory(e) {
		return Qe(q(this), e);
	}
	getEntry(e) {
		return $e(q(this), e);
	}
	subscribeHistory(e) {
		return et(q(this), e);
	}
	getUnreadCount() {
		return tt(q(this));
	}
	markRead(e) {
		return nt(q(this), e);
	}
	markUnread(e) {
		return rt(q(this), e);
	}
	markAllRead() {
		return it(q(this));
	}
	clearHistory(e) {
		return at(q(this), e);
	}
	removeEntry(e) {
		return ot(q(this), e);
	}
	announceToast(e) {
		st(q(this), e);
	}
	restored = !1;
	leaving = !1;
	restoreConfig() {
		return ct(q(this));
	}
	restoreStore(e) {
		return lt(q(this), e);
	}
	saveRestorable() {
		ut(q(this));
	}
	restoreToasts() {
		return dt(q(this));
	}
	nativeBridge(e, t, n) {
		ft(q(this), e, t, n);
	}
	securityListeners = /* @__PURE__ */ new Set();
	onSecurity(e) {
		return pt(q(this), e);
	}
	secure(e, t, n) {
		mt(q(this), e, t, n);
	}
	prepare(e, t) {
		return ht(q(this), e, t);
	}
	auditOptions(e) {
		gt(q(this), e);
	}
	rendererFor(e) {
		return _t(q(this), e);
	}
	vetActions(e) {
		return vt(q(this), e);
	}
	traces = /* @__PURE__ */ new Map();
	lastTrace = [];
	get clock() {
		return yt(q(this));
	}
	get formatters() {
		return bt(q(this));
	}
	isReducedMotion() {
		return xt(q(this));
	}
	getTimingTrace(e) {
		return St(q(this), e);
	}
	testMode() {
		return Ct(q(this));
	}
	motionDelay(e) {
		return wt(q(this), e);
	}
	getDebugState() {
		return Tt(q(this));
	}
	timer(e, t) {
		Et(q(this), e, t);
	}
	configure(e) {
		Dt(q(this), e);
	}
	mount() {
		return Ot(q(this));
	}
	show(e, t = {}) {
		return zt(q(this), e, t);
	}
	update(e, t) {
		return Bt(q(this), e, t);
	}
	dismiss(e, t = {}) {
		return Vt(q(this), e, t);
	}
	remove(e, t = {}) {
		return Ht(q(this), e, t);
	}
	dismissGroup(e, t = {}) {
		return Ut(q(this), e, t);
	}
	updateGroup(e, t) {
		return Wt(q(this), e, t);
	}
	dismissAll(e = {}) {
		return Gt(q(this), e);
	}
	pause(e, t = "api") {
		Kt(q(this), e, t);
	}
	resume(e, t = "api") {
		qt(q(this), e, t);
	}
	extend(e, t) {
		return Jt(q(this), e, t);
	}
	getPauseReasons(e) {
		return Yt(q(this), e);
	}
	pauseQueue() {
		Xt(q(this));
	}
	resumeQueue() {
		Zt(q(this));
	}
	getRemaining(e) {
		return Qt(q(this), e);
	}
	getState(e) {
		return $t(q(this), e);
	}
	isActive(e) {
		return en(q(this), e);
	}
	getAll(e = {}) {
		return tn(q(this), e);
	}
	find(e) {
		return nn(q(this), e);
	}
	getQueue() {
		return rn(q(this));
	}
	getSnapshot() {
		return an(q(this));
	}
	subscribe(e) {
		return on(q(this), e);
	}
	once(e, t) {
		return sn(q(this), e, t);
	}
	onDismissed(e) {
		return cn(q(this), e);
	}
	onAction(e) {
		return ln(q(this), e);
	}
	notifyAction(e, t) {
		un(q(this), e, t);
	}
	on(e, t) {
		return dn(q(this), e, t);
	}
	off(e, t) {
		fn(q(this), e, t);
	}
	promise(e, t, n = {}) {
		return _n(q(this), e, t, n);
	}
	destroy() {
		pn(q(this));
	}
	bulk(e, t) {
		return mn(q(this), e, t);
	}
	targets(e) {
		return hn(q(this), e);
	}
	durationFor(e, t, n) {
		return yn(q(this), e, t, n);
	}
	duplicateOf(e) {
		return wn(q(this), e);
	}
	upsert(e, t) {
		Tn(q(this), e, t);
	}
	queued() {
		return En(q(this));
	}
	slotCount(e) {
		return Dn(q(this), e);
	}
	joinsGroupSlot(e, t) {
		return On(q(this), e, t);
	}
	promote() {
		kn(q(this));
	}
	enter(e) {
		X(q(this), e);
	}
	runHook(e, t, n, r) {
		An(q(this), e, t, n, r);
	}
	after(e, t, n) {
		bn(q(this), e, t, n);
	}
	startTimer(e, t = "start") {
		xn(q(this), e, t);
	}
	stopTimer(e) {
		Sn(q(this), e);
	}
	restart(e) {
		Cn(q(this), e);
	}
	exit(e, t) {
		jn(q(this), e, t);
	}
	destroyItem(e, t) {
		Mn(q(this), e, t);
	}
	move(e, t, n, r) {
		Nn(q(this), e, t, n, r);
	}
	event(e, t, n, r = {}) {
		return Pn(q(this), e, t, n, r);
	}
	fire(e, t, n, r = {}) {
		Fn(q(this), e, t, n, r);
	}
	changed() {
		In(q(this));
	}
};
// packages/components/dist/components/toast/toast-api.js
function Z() {
	return [...W.values()].map((e) => e.getDebugState());
}
function Rn(e = {}) {
	let t = Z(), n = {
		toasters: t.length,
		toasts: t.reduce((e, t) => e + t.toasts.length, 0),
		timers: t.reduce((e, t) => e + t.timers, 0),
		details: t.filter((e) => e.toasts.length || e.timers)
	};
	for (let e of [...W.values()]) e.destroy();
	if (W.clear(), I.clear(), V.clear(), z.clear(), e.assertClean && (n.toasts || n.timers)) throw Error(`WarToast leak: ${n.toasts} toast(s) and ${n.timers} timer(s) were left behind.`);
	return n;
}
function Q(e = {}) {
	let { id: t = "default", ...n } = e, r = W.get(t);
	return r ? r.configure(n) : W.set(t, r = new Ln(t, n)), r;
}
var zn = /* @__PURE__ */ "update.dismiss.remove.dismissGroup.updateGroup.dismissAll.pause.resume.getPauseReasons.pauseQueue.resumeQueue.extend.getRemaining.getState.isActive.getAll.find.getQueue.getSnapshot.subscribe.on.off.once.onDismissed.onAction.announce.getHistory.getEntry.subscribeHistory.getUnreadCount.markRead.markUnread.markAllRead.clearHistory.removeEntry.promise".split(".");
function $(e = "default") {
	let t = () => Q({ id: e }), n = (e, n) => t().show(e, n), r = n;
	for (let e of [
		"info",
		"success",
		"warning",
		"error",
		"loading"
	]) r[e] = (t, r) => n(t, {
		...r,
		type: e
	});
	for (let e of zn) r[e] = (...n) => {
		let r = t();
		return r[e].apply(r, n);
	};
	return r;
}
var Bn = $();
export { h as A, T as C, g as D, v as E, f as F, n as I, i as L, l as M, ee as N, y as O, d as P, A as S, _ as T, M as _, $ as a, Ne as b, jt as c, We as d, He as f, N as g, ze as h, Bn as i, o as j, S as k, kt as l, Ue as m, Z as n, J as o, Re as p, Rn as r, Y as s, Q as t, Be as u, Fe as v, Me as w, O as x, k as y };
