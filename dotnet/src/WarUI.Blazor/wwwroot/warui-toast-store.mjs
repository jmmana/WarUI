import { i as e, n as t } from "./warui-dev-warn.mjs";
// packages/components/dist/components/toast/toast-warnings.js
var n = {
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
}, r = {
	warnings: "console",
	ignoreWarnings: []
}, i = /* @__PURE__ */ new Set();
function a(e) {
	Object.assign(r, e), i.clear();
}
function o() {
	return globalThis.process?.env?.NODE_ENV === "production";
}
function s(e, n) {
	if (o() || r.ignoreWarnings.includes(e)) return;
	let a = `${e}:${n}`;
	if (i.has(a)) return;
	i.add(a);
	let s = {
		code: e,
		message: n
	};
	r.onWarning?.(s);
	let c = r.warnings;
	if (typeof c == "function") c(s);
	else if (c === "error") throw Error(`[${e}] ${n}`);
	else c === "console" && t("war-toast", `${e} ${n}`);
}
function c(e, t) {
	i.delete(`${e}:${t}`), s(e, t);
}
function l(t) {
	e(t);
}
// packages/components/dist/components/toast/toast-deprecations.js
var u = [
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
function d(e, t = (e) => c(e.code, `"${e.old}" is deprecated since ${e.since}; use "${e.replacement}". It is removed in ${e.removeIn}.`)) {
	let n = { ...e }, r = [];
	for (let e of u) {
		if (!(e.old in n)) continue;
		let i = n[e.old];
		delete n[e.old], e.replacement in n || (n[e.replacement] = e.convert ? e.convert(i) : i), r.push(e), t(e);
	}
	return {
		options: n,
		deprecated: r
	};
}
function f() {
	return u.map((e) => ({
		from: e.old,
		to: e.replacement,
		since: e.since,
		removeIn: e.removeIn,
		code: e.code
	}));
}
function p(e, t) {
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
function m(e) {
	let t = 0, n = "", r = 0, i = /\btoast(?:\.(?:info|success|warning|error|loading|promise))?\(/g;
	for (let a = i.exec(e); a; a = i.exec(e)) {
		let o = a.index + a[0].length - 1, s = p(e, o), c = e.slice(o, s);
		for (let e of u) {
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
// packages/components/dist/components/toast/toast-history.js
var h = 1, g = {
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
function _(e) {
	if (e != null) return typeof e == "string" ? e : e.textContent ?? "";
}
var v = class {
	clock;
	config = {
		...g,
		sync: { ...g.sync }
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
		return this.config.enabled;
	}
	configure(e) {
		let { sync: t, ...n } = typeof e == "boolean" ? { enabled: e } : {
			enabled: !0,
			...e
		};
		Object.assign(this.config, n), t && Object.assign(this.config.sync, t), this.config.enabled && (this.hydrate(), this.schedulePrune()), this.connect();
	}
	onRemoteDismiss(e) {
		this.remoteDismiss = e;
	}
	get(e = {}) {
		this.expire();
		let t = e.text?.toLowerCase();
		return this.list.filter((n) => (e.type === void 0 || n.type === e.type) && (e.reason === void 0 || n.reason === e.reason) && (e.read === void 0 || n.read === e.read) && (e.group === void 0 || n.groups.includes(e.group)) && (e.since === void 0 || n.dismissedAt >= e.since) && (t === void 0 || `${n.message} ${n.description ?? ""}`.toLowerCase().includes(t))).map((e) => ({ ...e })).reverse();
	}
	getEntry(e) {
		let t = this.list.find((t) => t.id === e);
		return t ? { ...t } : void 0;
	}
	get unreadCount() {
		return this.list.reduce((e, t) => e + +!t.read, 0);
	}
	subscribe(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	record(e, t, n = {}) {
		if (!this.config.enabled || n.history === !1 || this.config.include && !this.config.include(e)) return;
		let r = {
			schemaVersion: 1,
			id: e.id,
			message: _(e.message) ?? "",
			description: _(e.description),
			type: e.type,
			reason: t,
			shownAt: this.clock().now(),
			dismissedAt: this.clock().now(),
			read: this.config.markReadOn === "dismiss-by-user" && t === "user",
			count: e.count,
			groups: [...e.groups],
			meta: n.meta ?? e.data,
			sensitive: n.sensitive || void 0
		};
		for (let e of [n.redact, this.config.redact]) r && e && (r = e(r));
		if (r) return this.insert(r), this.emit({
			type: "add",
			entries: [r]
		}), this.post({
			type: "add",
			entries: [r]
		}), { ...r };
	}
	markRead(e) {
		return this.setRead(typeof e == "string" ? [e] : e, !0);
	}
	markUnread(e) {
		return this.setRead(typeof e == "string" ? [e] : e, !1);
	}
	markAllRead() {
		return this.setRead(this.list.filter((e) => !e.read).map((e) => e.id), !0);
	}
	remove(e) {
		let t = this.list.findIndex((t) => t.id === e);
		if (t < 0) return !1;
		let [n] = this.list.splice(t, 1);
		return this.changed({
			type: "remove",
			entries: [n]
		}), this.post({
			type: "remove",
			ids: [e]
		}), !0;
	}
	clear(e) {
		let t = e ? new Set(this.get(e).map((e) => e.id)) : new Set(this.list.map((e) => e.id)), n = this.list.filter((e) => t.has(e.id));
		return this.list = this.list.filter((e) => !t.has(e.id)), n.length ? (this.changed({
			type: "clear",
			entries: n
		}), this.post({
			type: "clear",
			ids: [...t]
		}), this.config.onHistoryClear?.(), n.length) : 0;
	}
	destroy() {
		this.clock().clearTimeout(this.write), this.clock().clearTimeout(this.prune), this.channel?.close(), this.channel = void 0, this.listeners.clear();
	}
	insert(e) {
		let t = this.list.findIndex((t) => t.id === e.id);
		for (t >= 0 && this.list.splice(t, 1), this.list.push(e); this.list.length > this.config.maxEntries;) {
			let e = this.list.shift();
			this.config.onEvict?.(e, "capacity");
		}
		this.persist();
	}
	setRead(e, t) {
		let n = this.list.filter((n) => e.includes(n.id) && n.read !== t);
		if (!n.length) return 0;
		for (let e of n) e.read = t;
		return this.changed({
			type: "update",
			entries: n
		}), this.config.onReadStateChange?.(n.map((e) => e.id), t), this.post({
			type: t ? "read" : "unread",
			ids: n.map((e) => e.id)
		}), n.length;
	}
	changed(e) {
		this.persist(), this.emit(e);
	}
	emit(e) {
		for (let t of this.listeners) try {
			t(e);
		} catch (e) {
			c("WT-W011", `a history listener failed (${String(e)}).`);
		}
		this.config.onUnreadCountChange?.(this.unreadCount);
	}
	expire() {
		let { ttlMs: e } = this.config;
		if (e <= 0) return;
		let t = this.clock().now() - e, n = this.list.filter((e) => e.dismissedAt < t);
		if (n.length) {
			this.list = this.list.filter((e) => e.dismissedAt >= t);
			for (let e of n) this.config.onEvict?.(e, "ttl");
			this.changed({
				type: "remove",
				entries: n
			});
		}
	}
	schedulePrune() {
		this.clock().clearTimeout(this.prune), this.config.ttlMs <= 0 || this.config.pruneIntervalMs <= 0 || (this.prune = this.clock().setTimeout(() => {
			this.expire(), this.schedulePrune();
		}, this.config.pruneIntervalMs));
	}
	storageObject() {
		let { storage: e } = this.config;
		try {
			if (e === "local") return globalThis.localStorage;
			if (e === "session") return globalThis.sessionStorage;
		} catch (e) {
			this.config.onStorageError?.(e);
		}
	}
	persist() {
		let { storage: e, writeDebounceMs: t } = this.config;
		e !== "memory" && this.config.enabled && (this.clock().clearTimeout(this.write), this.write = this.clock().setTimeout(() => {
			let t = this.list.filter((e) => !e.sensitive).map((e) => ({ ...e }));
			try {
				if (typeof e == "object") {
					let n = e.save(t);
					n instanceof Promise && n.catch((e) => this.config.onStorageError?.(e));
				} else this.storageObject()?.setItem(this.config.storageKey, JSON.stringify({
					schemaVersion: 1,
					entries: t
				}));
			} catch (e) {
				this.config.onStorageError?.(e);
			}
		}, t));
	}
	hydrate() {
		let { storage: e } = this.config;
		if (e === "memory") return;
		let t = (e, t) => {
			let n = e;
			if (t !== 1) {
				if (!this.config.migrate) {
					this.config.onStorageError?.(/* @__PURE__ */ Error(`unknown history schema ${t}`));
					return;
				}
				n = this.config.migrate(e, t);
			}
			let r = new Set(this.list.map((e) => e.id));
			this.list = [...n.filter((e) => !r.has(e.id)), ...this.list].slice(-this.config.maxEntries), this.expire(), this.emit({
				type: "add",
				entries: n
			});
		};
		try {
			if (typeof e == "object") {
				let n = e.load();
				if (!(n instanceof Promise)) return t(n, 1);
				let r = !1, i = this.clock().setTimeout(() => {
					r = !0, this.config.onStorageError?.(/* @__PURE__ */ Error("history load timed out"));
				}, this.config.loadTimeoutMs);
				n.then((e) => {
					this.clock().clearTimeout(i), r || t(e, 1);
				}, (e) => {
					this.clock().clearTimeout(i), this.config.onStorageError?.(e);
				});
				return;
			}
			let n = this.storageObject()?.getItem(this.config.storageKey);
			if (!n) return;
			let r = JSON.parse(n);
			t(r.entries ?? [], r.schemaVersion ?? 0);
		} catch (e) {
			this.config.onStorageError?.(e);
		}
	}
	connect() {
		let { sync: e } = this.config;
		this.config.enabled && e.enabled && typeof BroadcastChannel == "function" ? this.channel || (this.channel = new BroadcastChannel(e.channelName), this.channel.onmessage = (e) => this.receive(e.data)) : (this.channel?.close(), this.channel = void 0);
	}
	broadcastDismiss(e) {
		this.config.sync.dismiss && this.post({
			type: "dismiss",
			ids: [e]
		});
	}
	post(e) {
		this.channel && this.channel.postMessage({
			...e,
			tabId: this.tabId,
			clock: this.clock().now() * 1e3 + this.ticks++ % 1e3
		});
	}
	receive(e) {
		if (!e || e.tabId === this.tabId) return;
		let { sync: t } = this.config;
		t.onSyncMessage?.(e);
		let n = e.ids ?? [];
		if (e.type === "dismiss") for (let e of n) this.remoteDismiss?.(e);
		else if (e.type === "add") for (let n of e.entries ?? []) {
			let e = this.list.find((e) => e.id === n.id);
			if (e) {
				t.onSyncConflict?.(e, n);
				let r = typeof t.conflictStrategy == "function" ? t.conflictStrategy(e, n) : n.dismissedAt >= e.dismissedAt ? n : e;
				this.insert({ ...r });
			} else this.insert({ ...n });
			this.emit({
				type: "add",
				entries: [n]
			});
		}
		else if (e.type === "read" || e.type === "unread") {
			let t = e.type === "read", r = this.list.filter((e) => n.includes(e.id) && e.read !== t);
			for (let e of r) e.read = t;
			r.length && this.changed({
				type: "update",
				entries: r
			});
		} else if (e.type === "remove" || e.type === "clear") {
			let t = this.list.filter((e) => n.includes(e.id));
			this.list = this.list.filter((e) => !n.includes(e.id)), t.length && this.changed({
				type: e.type,
				entries: t
			});
		}
	}
};
// packages/components/dist/components/toast/toast-i18n.js
function ee(e, t = {}) {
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
		relativeTime: (t, n = {}) => y(t, n.now ?? Date.now(), e, n.style, n.justNow),
		...t
	};
}
var te = [
	["year", 31536e3],
	["month", 2592e3],
	["day", 86400],
	["hour", 3600],
	["minute", 60],
	["second", 1]
];
function y(e, t, n, r = "long", i = "just now") {
	let a = Math.round((Number(e) - t) / 1e3);
	if (Math.abs(a) < 5) return i;
	let o = new Intl.RelativeTimeFormat(n, {
		numeric: "auto",
		style: r
	});
	for (let [e, t] of te) if (Math.abs(a) >= t || e === "second") return o.format(Math.trunc(a / t), e);
	return i;
}
var b = /[぀-ヿ㐀-䶿一-鿿가-힯]/gu, ne = {
	wpm: 200,
	cps: 7
};
function re(e, t = {}) {
	let { wpm: n, cps: r } = {
		...ne,
		...t
	}, i = e.match(b)?.length ?? 0, a = e.replace(b, " ").split(/\s+/).filter(Boolean).length;
	return Math.round(a / n * 6e4 + i / r * 1e3);
}
var ie = /^[\s←→↩↪↶↷➜➔➡⬅»«›‹▶◀⇒⇐]+$/u;
function ae(e, t, n, r) {
	return !r || e === "never" ? !1 : e === "always" ? !0 : n === void 0 ? typeof t == "string" && ie.test(t) : n;
}
// packages/components/dist/components/toast/toast-announce.js
var x = {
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
function S(e, t = x) {
	if (e.announceText) return e.announceText;
	let n = (e) => typeof e == "string" ? e : e?.textContent ?? "", r = t.severityPrefix ? t.severityLabels[e.type] : void 0, i = [n(e.message), n(e.description)].filter(Boolean);
	return `${r ? `${r}: ` : ""}${i.join(". ")}`.trim();
}
var C = class {
	clock;
	config = {
		...x,
		severityLabels: { ...x.severityLabels }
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
function w(e) {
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
function T(e) {
	let t = w(e);
	return {
		records: t.entries,
		stopCapture: () => t.stop(),
		clear: () => t.clear()
	};
}
// packages/components/dist/components/toast/toast-native.js
var oe = {
	enabled: !1,
	when: "hidden",
	dedupeAcrossTabs: !0,
	fallback: "toast"
}, E = () => globalThis.Notification;
function D() {
	return E()?.permission ?? "unsupported";
}
async function se() {
	let e = E();
	return e ? e.requestPermission() : "unsupported";
}
function O() {
	return {
		supported: E() !== void 0,
		permission: D(),
		hidden: typeof document < "u" && document.hidden
	};
}
var k = /* @__PURE__ */ new Map(), A;
function ce() {
	A || typeof BroadcastChannel != "function" || (A = new BroadcastChannel("war-toast-native"), A.onmessage = (e) => {
		k.set(e.data.tag, Date.now());
	});
}
function le(e, t) {
	if (!t.enabled || t.filter && !t.filter(e)) return "skipped";
	let n = O();
	if (t.when === "hidden" && !n.hidden) return "skipped";
	if (!n.supported || n.permission !== "granted") return "fallback";
	let r = `war-toast:${e.id}`;
	if (t.dedupeAcrossTabs) {
		ce();
		let e = k.get(r);
		if (e !== void 0 && Date.now() - e < 3e3) return "skipped";
		k.set(r, Date.now()), A?.postMessage({ tag: r });
	}
	let i = new (E())(_(e.message) ?? "", {
		body: _(e.description),
		tag: r
	});
	return i.onclick = () => {
		globalThis.focus?.(), i.close(), t.onNativeNotificationClick?.(e);
	}, "sent";
}
// packages/components/dist/components/toast/toast-security.js
var j = [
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
], M = [
	"href",
	"title",
	"lang",
	"dir"
], N = [
	"http",
	"https",
	"mailto",
	"tel"
], ue = /* @__PURE__ */ new Set([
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
function P(e, t = N) {
	let n = e.replace(/[\u0000- \u007f-\u009f]/g, "");
	if (!n) return !1;
	let r = /^([a-z][a-z0-9+.-]*):/i.exec(n);
	return !r || t.includes(r[1].toLowerCase());
}
var F = /* @__PURE__ */ new Map();
function de(e) {
	if (!e) return null;
	if (F.has(e)) return F.get(e) ?? null;
	let t = globalThis.trustedTypes, n = null;
	try {
		n = t?.createPolicy(e, { createHTML: (e) => e }) ?? null;
	} catch {
		n = null;
	}
	return F.set(e, n), n;
}
function I(e, t = {}, n = document) {
	let r = new Set(t.allowedTags ?? j), i = new Set(t.allowedAttributes ?? M), a = t.allowedSchemes ?? N, o = [], s = de(t.trustedTypesPolicyName), c = new DOMParser().parseFromString(s ? s.createHTML(e) : e, "text/html"), l = n.createElement("span"), u = (e, t) => {
		for (let s of Array.from(e.childNodes)) {
			if (s.nodeType === 3) {
				t.appendChild(n.createTextNode(s.textContent ?? ""));
				continue;
			}
			if (s.nodeType !== 1) continue;
			let e = s, c = e.localName;
			if (ue.has(c)) {
				o.push(`<${c}>`);
				continue;
			}
			if (!r.has(c)) {
				o.push(`<${c}>`), u(e, t);
				continue;
			}
			let l = n.createElement(c);
			for (let t of Array.from(e.attributes)) {
				let e = t.name.toLowerCase();
				i.has(e) && !e.startsWith("on") && (e !== "href" || P(t.value, a)) ? l.setAttribute(e, t.value) : o.push(`${c}[${e}]`);
			}
			c === "a" && l.hasAttribute("href") && l.setAttribute("rel", "noopener noreferrer"), u(e, l), t.appendChild(l);
		}
	};
	return u(c.body, l), {
		node: l,
		removed: o
	};
}
// packages/components/dist/components/toast/toast-store.js
var L = /* @__PURE__ */ new Map();
function fe(e, t) {
	V.includes(e) ? c("WT-W012", `"${e}" is a built-in type and cannot be replaced.`) : L.set(e, Object.freeze({ ...t }));
}
function R(e) {
	return L.delete(e);
}
function z() {
	return [...L.keys()];
}
function B(e) {
	return e ? Object.entries(e).filter(([, e]) => !/[;{}]/.test(e)).map(([e, t]) => `${e === "tone" ? "--tone" : e.startsWith("--") ? e : `--${e}`}:${t}`).join(";") : "";
}
var V = [
	"neutral",
	"info",
	"success",
	"warning",
	"error",
	"loading"
];
function H(e) {
	return e == null || Number.isNaN(e) ? e === null ? null : void 0 : Math.min(100, Math.max(0, e));
}
var U = /* @__PURE__ */ new Set();
function W(e) {
	if (e == null || e === "") return "neutral";
	let t = typeof e == "string" ? e : "";
	return V.find((e) => e === t.toLowerCase()) || (L.has(t) ? t : (U.has(t || typeof e) || (U.add(t || typeof e), c("WT-W001", `Unknown toast type "${t || typeof e}"; using "neutral".`)), "neutral"));
}
var G = /* @__PURE__ */ new Map();
function pe(e, t) {
	G.set(e, t);
}
function me(e) {
	return G.delete(e);
}
function he(e) {
	return G.get(e);
}
var ge = {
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
	allowedUrlSchemes: N,
	reducedMotion: "never",
	reducedMotionDurationMultiplier: 1
}, _e = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;
function K(e, t) {
	if (typeof e != "string") return e;
	let n = t.normalizeText ? e.replace(_e, "") : e, r = t.maxMessageLength;
	return r > 0 && n.length > r && (n = `${[...n].slice(0, Math.max(0, r - 1)).join("")}…`), n;
}
function q(e) {
	return ["click", "escape"].includes(e) ? "user" : [
		"timeout",
		"user",
		"action",
		"swipe",
		"synced",
		"native-fallback"
	].includes(e) ? e : "programmatic";
}
var J = /* @__PURE__ */ new Map(), ve = {
	now: () => Date.now(),
	setTimeout: (e, t) => setTimeout(e, t),
	clearTimeout: (e) => clearTimeout(e)
}, Y = /* @__PURE__ */ new Map(), ye = 0;
function X(e) {
	return e === void 0 ? [] : Object.freeze(typeof e == "string" ? [e] : [...e]);
}
var be = class {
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
			...ge,
			...t
		}, this.history = new v(() => this.clock), this.announcer = new C(() => this.clock), this.applyAnnounce(t.announce), this.history.onRemoteDismiss((e) => this.dismiss(e, { reason: "synced" })), t.history !== void 0 && this.history.configure(t.history), t.restore && this.restoreToasts();
	}
	history;
	announcer;
	applyAnnounce(e) {
		if (!e) return;
		let { minIntervalMs: t, maxBatch: n, summaryTemplate: r, ...i } = e;
		this.announcer.configure({
			...i,
			...t !== void 0 && { minAnnounceGap: t },
			...n !== void 0 && { batchThreshold: n },
			...r !== void 0 && { batchTemplate: r }
		});
	}
	announce(e, t = "polite") {
		this.announcer.announce(e, t);
	}
	getHistory(e) {
		return this.history.get(e);
	}
	getEntry(e) {
		return this.history.getEntry(e);
	}
	subscribeHistory(e) {
		return this.history.subscribe(e);
	}
	getUnreadCount() {
		return this.history.unreadCount;
	}
	markRead(e) {
		return this.history.markRead(e);
	}
	markUnread(e) {
		return this.history.markUnread(e);
	}
	markAllRead() {
		return this.history.markAllRead();
	}
	clearHistory(e) {
		return this.history.clear(e);
	}
	removeEntry(e) {
		return this.history.remove(e);
	}
	announceToast(e) {
		let t = e.snapshot, n = t.politeness ?? (t.type === "error" ? "assertive" : "polite");
		this.announcer.announce(S({
			...t,
			announceText: e.options.announceText
		}, this.announcer.config), n, t.id);
	}
	restored = !1;
	leaving = !1;
	restoreConfig() {
		let e = this.config.restore;
		if (e) return {
			enabled: !0,
			storage: "memory",
			storageKey: `war-toast-restore:${this.id}`,
			maxAgeMs: 0,
			all: !1,
			...e === !0 ? {} : e
		};
	}
	restoreStore(e) {
		try {
			if (e.storage === "session") return globalThis.sessionStorage;
			if (e.storage === "local") return globalThis.localStorage;
		} catch {}
		return {
			getItem: (e) => J.get(e) ?? null,
			setItem: (e, t) => void J.set(e, t)
		};
	}
	saveRestorable() {
		let e = this.restoreConfig();
		if (!e?.enabled || this.leaving) return;
		let t = [];
		for (let n of this.items.values()) {
			if (!e.all && !n.options.restore && !n.options.persistent || n.options.sensitive) continue;
			let r = this.getRemaining(n.snapshot.id) ?? n.remaining;
			t.push({
				id: n.snapshot.id,
				message: _(n.snapshot.message) ?? "",
				description: _(n.snapshot.description),
				type: n.snapshot.type,
				remaining: Number.isFinite(r) ? r : null,
				savedAt: this.clock.now()
			});
		}
		try {
			this.restoreStore(e).setItem(e.storageKey, JSON.stringify(t));
		} catch (e) {
			c("WT-W011", `could not save toasts (${String(e)}).`);
		}
	}
	restoreToasts() {
		let e = this.restoreConfig();
		if (!e?.enabled || this.restored) return 0;
		this.restored = !0;
		let t = [];
		try {
			t = JSON.parse(this.restoreStore(e).getItem(e.storageKey) ?? "[]");
		} catch {
			t = [];
		}
		let n = 0, r = this.clock.now();
		for (let i of t) {
			let t = r - i.savedAt;
			if (e.maxAgeMs > 0 && t > e.maxAgeMs) continue;
			let a = i.remaining === null ? 1e400 : i.remaining - t;
			a <= 0 || this.items.has(i.id) || (this.show(i.message, {
				id: i.id,
				type: i.type,
				description: i.description,
				duration: Number.isFinite(a) ? a : 0,
				restore: !0
			}), e.onToastRestore?.(i), n++);
		}
		return n;
	}
	nativeBridge(e, t, n) {
		let r = this.config.notificationBridge;
		if (!t.native || !r?.enabled) return;
		let i = {
			...oe,
			...r
		};
		le(e, i) === "fallback" && i.fallback === "history-only" && this.remove(n, { reason: "native-fallback" });
	}
	securityListeners = /* @__PURE__ */ new Set();
	onSecurity(e) {
		return this.securityListeners.add(e), () => this.securityListeners.delete(e);
	}
	secure(e, t, n) {
		for (let r of this.securityListeners) try {
			r({
				type: e,
				detail: t,
				id: n
			});
		} catch (e) {
			c("WT-W011", `a security listener failed (${String(e)}).`);
		}
	}
	prepare(e, t) {
		if ((t.contentMode ?? this.config.contentMode) !== "html" || typeof e != "string") return e;
		let n = t.sanitize === void 0 ? this.config.sanitize : t.sanitize;
		if (n === null) return this.secure("sanitize-missing", e, t.id), c("WT-W004", "html mode needs a sanitizer; showing text."), e;
		try {
			let r = e;
			if (n) {
				let t = n(e);
				if (typeof t != "string") {
					if (!(t instanceof Node)) throw TypeError("a sanitizer returns a string or a Node");
					return t;
				}
				r = t;
			}
			let { node: i, removed: a } = I(r, {
				trustedTypesPolicyName: this.config.trustedTypesPolicyName,
				allowedSchemes: this.config.allowedUrlSchemes
			});
			return a.length && this.secure("sanitized", a, t.id), i;
		} catch (n) {
			return this.secure("sanitize-error", n, t.id), this.config.onSanitizeError?.(n), c("WT-W010", `the sanitizer failed (${String(n)}); showing text.`), e;
		}
	}
	auditOptions(e) {
		e.style && c("WT-S001", "the \"style\" option writes inline styles."), e.contentMode === "html" && e.sanitize && c("WT-S002", "a custom sanitizer is in use.");
		for (let t of [e.action, ...e.actions ?? []]) t?.href?.toLowerCase().startsWith("http:") && c("WT-S003", `the action link "${t.href}" is not https.`);
	}
	rendererFor(e) {
		if (e.render) return e.render;
		let t = e.template;
		if (typeof t == "function") return t;
		if (typeof t == "string") {
			let e = G.get(t);
			return e || c("WT-W006", `no template named \"${t}\".`), e;
		}
	}
	vetActions(e) {
		let t = (t) => !t?.href || P(t.href, this.config.allowedUrlSchemes) ? t : (this.secure("blocked-url", t.href, e.id), c("WT-W005", `blocked the action link \"${t.href}\".`), {
			...t,
			href: void 0
		});
		if (!e.action && !e.actions) return e;
		let n = { ...e };
		return e.action && (n.action = t(e.action)), e.actions && (n.actions = e.actions.map((e) => t(e))), n;
	}
	traces = /* @__PURE__ */ new Map();
	lastTrace = [];
	get clock() {
		return this.config.clock ?? ve;
	}
	get formatters() {
		return ee(this.config.locale ?? "en", this.config.formatters);
	}
	isReducedMotion() {
		let e = this.testMode();
		if (e && e.reducedMotion !== "system") return e.reducedMotion;
		let t = this.config.reducedMotion;
		return t === "always" || t !== "never" && typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	getTimingTrace(e) {
		return this.traces.get(e) ?? [];
	}
	testMode() {
		let e = this.config.testMode;
		if (e) return {
			animations: "instant",
			reducedMotion: "system",
			...e === !0 ? {} : e
		};
	}
	motionDelay(e) {
		let t = this.testMode();
		return t && t.animations !== "normal" || this.isReducedMotion() ? 0 : e;
	}
	getDebugState() {
		let e = 0, t = [];
		for (let n of this.items.values()) e += [
			n.timer,
			n.phase,
			n.expiry
		].filter((e) => e !== void 0).length, t.push({
			id: n.snapshot.id,
			state: n.snapshot.state,
			type: n.snapshot.type,
			pauseReasons: [...n.paused],
			remaining: this.getRemaining(n.snapshot.id)
		});
		return {
			id: this.id,
			toasts: t,
			queued: t.filter((e) => e.state === "queued").length,
			timers: e,
			historyEntries: this.history.get().length,
			announcementsPending: this.announcer.pending
		};
	}
	timer(e, t) {
		this.config.onTimer?.({
			type: e,
			id: t.snapshot.id,
			remaining: t.remaining,
			at: this.clock.now()
		});
	}
	configure(e) {
		Object.assign(this.config, e), e.history !== void 0 && this.history.configure(e.history), this.applyAnnounce(e.announce), e.restore && this.restoreToasts(), this.promote();
	}
	mount() {
		return this.mounts++, this.promote(), () => {
			this.mounts--;
		};
	}
	show(e, t = {}) {
		this.config.compat && (t = d(t, (e) => {
			c(e.code, `"${e.old}" is deprecated since ${e.since}; use "${e.replacement}".`), this.secure("deprecated", e.old, t.id);
		}).options), this.config.devWarnings && this.auditOptions(t), t = this.vetActions(t), e = this.prepare(K(e, this.config), t), t.description !== void 0 && (t = {
			...t,
			description: this.prepare(K(t.description, this.config), t)
		});
		let n = t.id ? this.items.get(t.id) : void 0;
		if (n) return this.upsert(n, {
			...t,
			message: e
		}), n.handle;
		let r = t.id ? void 0 : this.duplicateOf(t);
		if (r) {
			let n = t.dedupeStrategy ?? "ignore";
			return n === "replace" && this.upsert(r, {
				...t,
				message: e
			}), n === "count" && (r.snapshot = Object.freeze({
				...r.snapshot,
				count: r.snapshot.count + 1
			}), this.restart(r), this.changed()), this.fire("deduplicated", r, r.snapshot.state, {
				dedupeKey: t.dedupeKey,
				strategy: n
			}), r.handle;
		}
		let i = t.id;
		for (; !i;) {
			let e = `war-toast-${++ye}`;
			this.items.has(e) || (i = e);
		}
		let a = W(t.type), o = L.get(a), s, l = new Promise((e) => s = e), u = Object.freeze({
			id: i,
			message: e,
			description: t.description,
			iconMirror: t.iconMirror,
			iconDirectional: t.iconDirectional,
			contentDir: t.contentDir,
			chromeDir: t.chromeDir,
			writingMode: t.writingMode,
			textOrientation: t.textOrientation,
			timestamp: t.timestamp === void 0 ? void 0 : Number(t.timestamp),
			showRelativeTime: t.showRelativeTime,
			relativeTimeStyle: t.relativeTimeStyle,
			render: this.rendererFor(t),
			headless: t.headless,
			renderActions: t.renderActions,
			header: t.header,
			footer: t.footer,
			type: a,
			state: "queued",
			duration: this.durationFor(a, t, e),
			icon: t.icon ?? o?.icon,
			action: t.action,
			actions: t.actions,
			data: t.data,
			input: t.input,
			closeButton: t.closeButton,
			dismissOnClick: t.dismissOnClick,
			politeness: t.politeness ?? o?.politeness,
			role: t.role,
			closeLabel: t.closeLabel,
			variant: t.variant,
			titleTag: t.titleTag,
			avatar: t.avatar,
			lines: t.lines,
			expandable: t.expandable,
			progressValue: H(t.progressValue),
			dir: t.dir,
			lang: t.lang,
			className: t.className,
			style: [B(o?.tokens), t.style].filter(Boolean).join(";") || void 0,
			groups: X(t.group),
			groupId: t.groupId,
			persist: t.persist,
			routeScope: t.routeScope,
			namespace: t.namespace,
			priority: t.priority ?? 0,
			count: 1
		});
		this.config.debugTiming && this.traces.set(i, this.lastTrace);
		let f = {
			snapshot: u,
			options: t,
			resolve: s,
			order: ++this.order,
			createdAt: this.clock.now(),
			startedAt: 0,
			remaining: u.duration,
			paused: new Set(this.pausedAll),
			handle: void 0
		}, p = i, m = () => this.items.get(p) === f ? f : void 0;
		f.handle = {
			id: i,
			closed: l,
			get state() {
				return f.snapshot.state;
			},
			get count() {
				return f.snapshot.count;
			},
			update: (e) => m() ? this.update(p, e) : !1,
			dismiss: (e) => m() ? this.dismiss(p, e) : !1,
			isActive: () => m() !== void 0
		}, this.items.set(i, f), this.fire("queued", f, "queued"), this.changed(), this.promote();
		let h = [...this.items.values()].filter((e) => e.snapshot.state === "queued");
		for (let e of h.slice(0, Math.max(0, h.length - this.config.maxQueued))) this.remove(e.snapshot.id, { reason: "overflow" });
		this.nativeBridge(u, t, i), this.saveRestorable();
		let { signal: g } = t;
		if (g) {
			let e = () => f.handle.dismiss({ reason: "aborted" });
			g.aborted ? e() : (g.addEventListener("abort", e, { once: !0 }), l.then(() => g.removeEventListener("abort", e)));
		}
		return this.config.timerStart === "enqueued" && f.snapshot.state === "queued" && Number.isFinite(f.remaining) && (f.expiry = this.clock.setTimeout(() => {
			f.snapshot.state === "queued" && this.remove(p, { reason: "timeout" });
		}, f.remaining)), f.handle;
	}
	update(e, t) {
		let n = this.items.get(e);
		if (!n) return !1;
		t = this.vetActions({
			...t,
			id: e
		}), delete t.id;
		let r = {
			...n.options,
			...t
		};
		typeof t.message == "string" && (t = {
			...t,
			message: this.prepare(t.message, r)
		}), typeof t.description == "string" && (t = {
			...t,
			description: this.prepare(t.description, r)
		});
		let i = n.snapshot, a = t.type ? W(t.type) : i.type, o = t.duration !== void 0 || a !== i.type;
		n.options = {
			...n.options,
			...t
		};
		let s = {
			...i,
			type: a,
			message: t.message ?? i.message,
			description: "description" in t ? t.description : i.description,
			icon: "icon" in t ? t.icon : i.icon,
			action: "action" in t ? t.action : i.action,
			groups: "group" in t ? X(t.group) : i.groups,
			groupId: "groupId" in t ? t.groupId : i.groupId,
			persist: "persist" in t ? t.persist : i.persist,
			routeScope: "routeScope" in t ? t.routeScope : i.routeScope,
			namespace: "namespace" in t ? t.namespace : i.namespace,
			priority: t.priority ?? i.priority,
			actions: "actions" in t ? t.actions : i.actions,
			data: "data" in t ? t.data : i.data,
			iconMirror: t.iconMirror ?? i.iconMirror,
			iconDirectional: t.iconDirectional ?? i.iconDirectional,
			contentDir: t.contentDir ?? i.contentDir,
			chromeDir: t.chromeDir ?? i.chromeDir,
			writingMode: t.writingMode ?? i.writingMode,
			textOrientation: t.textOrientation ?? i.textOrientation,
			timestamp: "timestamp" in t ? t.timestamp === void 0 ? void 0 : Number(t.timestamp) : i.timestamp,
			showRelativeTime: t.showRelativeTime ?? i.showRelativeTime,
			relativeTimeStyle: t.relativeTimeStyle ?? i.relativeTimeStyle,
			render: "render" in t || "template" in t ? this.rendererFor(t) : i.render,
			headless: t.headless ?? i.headless,
			renderActions: t.renderActions ?? i.renderActions,
			header: "header" in t ? t.header : i.header,
			footer: "footer" in t ? t.footer : i.footer,
			input: "input" in t ? t.input : i.input,
			closeButton: t.closeButton ?? i.closeButton,
			dismissOnClick: t.dismissOnClick ?? i.dismissOnClick,
			politeness: t.politeness ?? i.politeness,
			role: t.role ?? i.role,
			closeLabel: t.closeLabel ?? i.closeLabel,
			variant: t.variant ?? i.variant,
			titleTag: t.titleTag ?? i.titleTag,
			avatar: "avatar" in t ? t.avatar : i.avatar,
			lines: "lines" in t ? t.lines : i.lines,
			expandable: t.expandable ?? i.expandable,
			progressValue: "progressValue" in t ? H(t.progressValue) : i.progressValue,
			dir: t.dir ?? i.dir,
			lang: t.lang ?? i.lang,
			className: t.className ?? i.className,
			style: t.style ?? i.style,
			duration: o ? this.durationFor(a, n.options, t.message ?? i.message) : i.duration
		};
		return n.snapshot = Object.freeze(s), (t.timer === "reset" || o && t.timer !== "keep") && this.restart(n), this.fire("updated", n, s.state, { previous: i }), this.changed(), !0;
	}
	dismiss(e, t = {}) {
		let n = this.items.get(e);
		if (!n) return !1;
		let r = {
			reason: t.reason ?? "api",
			data: t.data
		};
		if (n.snapshot.state === "exiting" || n.vetting) return !0;
		let i = n.options.beforeDismiss;
		return i ? (n.vetting = !0, this.runHook(n, i, r.reason, (t, i) => {
			n.vetting = !1, !i && t !== !1 && this.items.get(e) === n && this.exit(n, r);
		})) : this.exit(n, r), !0;
	}
	remove(e, t = {}) {
		let n = this.items.get(e);
		if (!n) return !1;
		let r = t.reason ?? n.close?.reason ?? "api";
		return n.options.beforeDismiss?.({
			toast: n.snapshot,
			reason: r,
			preventDefault: () => {}
		}), this.destroyItem(n, {
			reason: r,
			data: t.data ?? n.close?.data
		}), !0;
	}
	dismissGroup(e, t = {}) {
		return this.bulk(this.getAll({ group: e }), (e) => e.state === "queued" ? this.remove(e.id, { reason: t.reason ?? "group" }) : this.dismiss(e.id, { reason: t.reason ?? "group" }));
	}
	updateGroup(e, t) {
		return this.getAll({ group: e }).filter((e) => this.update(e.id, t)).length;
	}
	dismissAll(e = {}) {
		let { exclude: t, keepPersistent: n, queuedOnly: r, animate: i = !0 } = e, a = this.getAll().filter((e) => r && e.state !== "queued" || n && !Number.isFinite(e.duration) ? !1 : typeof t == "function" ? !t(e) : !t?.includes(e.id));
		return this.bulk(a, (e) => {
			let t = { reason: "dismiss-all" };
			return !i || e.state === "queued" ? this.remove(e.id, t) : this.dismiss(e.id, t);
		});
	}
	pause(e, t = "api") {
		e === void 0 && this.pausedAll.add(t);
		for (let n of this.targets(e)) n.paused.add(t), n.snapshot.state === "visible" && (this.stopTimer(n), this.timer("pause", n), this.move(n, "paused", "paused"));
	}
	resume(e, t = "api") {
		e === void 0 && this.pausedAll.delete(t);
		for (let n of this.targets(e)) n.paused.delete(t), n.paused.size || n.snapshot.state !== "paused" || (this.move(n, "visible", "resumed"), this.startTimer(n, "resume"));
	}
	extend(e, t) {
		let n = this.items.get(e);
		if (!n || !Number.isFinite(n.remaining)) return !1;
		let r = n.timer !== void 0;
		return this.stopTimer(n), n.remaining += t, n.snapshot = Object.freeze({
			...n.snapshot,
			duration: n.snapshot.duration + t
		}), r && this.startTimer(n), this.changed(), !0;
	}
	getPauseReasons(e) {
		return [...this.items.get(e)?.paused ?? []];
	}
	pauseQueue() {
		this.held = !0;
	}
	resumeQueue() {
		this.held = !1, this.promote();
	}
	getRemaining(e) {
		let t = this.items.get(e);
		if (t) return t.timer === void 0 ? t.remaining : Math.max(0, t.remaining - (this.clock.now() - t.startedAt));
	}
	getState(e) {
		return this.items.get(e)?.snapshot.state;
	}
	isActive(e) {
		return this.items.has(e);
	}
	getAll(e = {}) {
		let t = [...this.items.values()].map((e) => e.snapshot), { group: n } = e;
		return n === void 0 ? t : t.filter((e) => e.groups.includes(n));
	}
	find(e) {
		return this.getAll().find(e);
	}
	getQueue() {
		return this.queued().map((e) => e.snapshot);
	}
	getSnapshot() {
		return this.dirty && (this.dirty = !1, this.snapshot = Object.freeze(this.getAll())), this.snapshot;
	}
	subscribe(e) {
		return this.subscribers.add(e), () => this.subscribers.delete(e);
	}
	once(e, t) {
		let n = this.on(e, (e) => {
			n(), t(e);
		});
		return n;
	}
	onDismissed(e) {
		return this.on("removed", (t) => e({
			...t,
			reason: t.reason ?? "api"
		}));
	}
	onAction(e) {
		return this.on("action", (t) => e({
			...t,
			actionId: t.actionId ?? ""
		}));
	}
	notifyAction(e, t) {
		let n = this.items.get(e);
		n && this.fire("action", n, n.snapshot.state, { actionId: t });
	}
	on(e, t) {
		let n = this.listeners.get(e) ?? /* @__PURE__ */ new Set();
		return this.listeners.set(e, n.add(t)), () => this.off(e, t);
	}
	off(e, t) {
		this.listeners.get(e)?.delete(t);
	}
	promise(e, t, n = {}) {
		let { signal: r, cancellable: i, cancelLabel: a, ...o } = n, s = new AbortController(), c = () => s.abort();
		r?.aborted ? c() : r?.addEventListener("abort", c, { once: !0 });
		let l = typeof e == "function" ? e(s.signal) : e, u = new Promise((e, t) => {
			let n = () => t(new DOMException("The toast was cancelled", "AbortError"));
			s.signal.aborted ? n() : s.signal.addEventListener("abort", n, { once: !0 }), l.then(e, t);
		}), d = this.show(t.loading, {
			...o,
			type: "loading",
			action: i ? {
				id: "cancel",
				label: a ?? "Cancel",
				onClick: () => (c(), !1)
			} : o.action
		}), f = (e, n) => {
			d.update({
				type: e,
				message: n,
				duration: o.duration,
				action: o.action
			}), t.finally?.();
		};
		return u.then((e) => {
			let { success: n } = t;
			f("success", typeof n == "function" ? n(e) : n);
		}, (e) => {
			let { error: n, cancelled: r } = t;
			e?.name === "AbortError" ? f("neutral", r ?? "Cancelled") : f("error", typeof n == "function" ? n(e) : n);
		}), {
			handle: d,
			unwrap: () => u
		};
	}
	destroy() {
		this.leaving = !0;
		for (let e of [...this.items.values()]) this.remove(e.snapshot.id, { reason: "unmount" });
		this.listeners.clear(), this.subscribers.clear(), this.history.destroy(), this.announcer.flush(), Y.delete(this.id);
	}
	bulk(e, t) {
		let n = this.blocked;
		this.blocked = !0;
		let r = 0;
		try {
			for (let n of e) t(n) && r++;
		} finally {
			this.blocked = n;
		}
		return this.promote(), r;
	}
	targets(e) {
		if (e === void 0) return [...this.items.values()];
		let t = this.items.get(e);
		return t ? [t] : [];
	}
	durationFor(e, t, n) {
		let { duration: r } = t, { readingSpeed: i, actionDuration: a, durationScale: o } = this.config, s = [], l = (e, t) => {
			this.config.debugTiming && s.push({
				step: e,
				value: t
			});
		};
		l("requested", typeof r == "number" ? r : NaN);
		let u = this.config.durationByType[e] ?? L.get(e)?.duration ?? (e === "loading" ? 1e400 : this.config.defaultDuration);
		if (l("type", u), i > 0) {
			let e = [n, t.description].map((e) => typeof e == "string" ? e : e?.textContent ?? "").join(" ").split(/\s+/).filter(Boolean).length;
			u += Math.round(e * 6e4 / i), l("reading", u);
		}
		(t.action || t.actions?.length || t.input) && (a === "persistent" && (u = 1e400), a === "extend" && (u += 5e3), l("action", u));
		let d;
		if (t.persistent) d = 1e400;
		else if (r === "auto") {
			let e = [n, t.description].map((e) => typeof e == "string" ? e : e?.textContent ?? "").join(" "), r = t.lang ?? this.config.locale ?? "en", i = this.config.computeDuration ? this.config.computeDuration(e, r) : re(e, this.config.readingRates);
			d = Math.max(i + 1500, 2e3), l("reading", d);
		} else d = r ?? u;
		if ((Number.isNaN(d) || d < 0) && (c("WT-W002", `invalid duration ${d}; using the default.`), d = u), d === 0 || !Number.isFinite(d)) return 1e400;
		let { minDuration: f, maxDuration: p } = this.config;
		d *= o > 0 ? o : 1, l("scale", d);
		let m = this.config.reducedMotionDurationMultiplier;
		return m > 0 && m !== 1 && this.isReducedMotion() && (d *= m, l("reduced", d)), f > 0 && (d = Math.max(d, f)), p > 0 && (d = Math.min(d, p)), l("clamp", d), l("final", Math.round(d)), this.lastTrace = s, Math.round(d);
	}
	duplicateOf(e) {
		if (!e.dedupeKey) return;
		let t = this.clock.now() - this.config.dedupeWindow;
		return [...this.items.values()].find((n) => n.options.dedupeKey === e.dedupeKey && n.snapshot.state !== "exiting" && n.createdAt >= t);
	}
	upsert(e, t) {
		e.snapshot.state === "exiting" && (this.clock.clearTimeout(e.phase), e.close = void 0, this.move(e, "visible", "visible")), this.update(e.snapshot.id, t), t.resetTimer !== !1 && this.restart(e);
	}
	queued() {
		return [...this.items.values()].filter((e) => e.snapshot.state === "queued").sort((e, t) => t.snapshot.priority - e.snapshot.priority || e.order - t.order);
	}
	slotCount(e) {
		let t = this.config.groupThreshold;
		if (t <= 0) return e.length;
		let n = /* @__PURE__ */ new Map();
		for (let t of e) {
			let e = t.snapshot.groupId;
			e !== void 0 && n.set(e, (n.get(e) ?? 0) + 1);
		}
		let r = 0, i = /* @__PURE__ */ new Set();
		for (let a of e) {
			let e = a.snapshot.groupId;
			if (e !== void 0 && (n.get(e) ?? 0) >= t) {
				if (i.has(e)) continue;
				i.add(e);
			}
			r += 1;
		}
		return r;
	}
	joinsGroupSlot(e, t) {
		let n = this.config.groupThreshold, r = e.snapshot.groupId;
		return n <= 0 || r === void 0 ? !1 : t.filter((e) => e.snapshot.groupId === r).length + 1 > n - 1 && t.some((e) => e.snapshot.groupId === r);
	}
	promote() {
		if (!(this.blocked || this.held || this.config.bufferBeforeMount && !this.mounts)) for (let e of this.queued()) {
			if (e.snapshot.state !== "queued" || e.vetting) continue;
			let t = [...this.items.values()].filter((e) => e.snapshot.state !== "queued"), n = t.filter((e) => e.snapshot.state === "exiting"), r = this.joinsGroupSlot(e, t), i = e.snapshot.priority >= this.config.bypassPriority || r;
			if (!i && this.slotCount(t) - this.slotCount(n) >= this.config.maxVisible) {
				if (this.config.queueOverflow === "drop-newest") {
					this.remove(e.snapshot.id, { reason: "overflow" });
					continue;
				}
				if (this.config.queueOverflow === "drop-oldest") {
					let e = t.find((e) => e.snapshot.state !== "exiting" && Number.isFinite(e.snapshot.duration));
					e && (this.remove(e.snapshot.id, { reason: "overflow" }), this.promote());
				}
				return;
			}
			if (!i && this.slotCount(t) >= this.config.maxVisible) return;
			this.enter(e);
		}
	}
	enter(e) {
		let t = () => {
			this.items.get(e.snapshot.id) === e && (e.expiry !== void 0 && (this.clock.clearTimeout(e.expiry), e.expiry = void 0, e.remaining = Math.max(0, e.remaining - (this.clock.now() - e.createdAt))), this.move(e, "entering", "entering"), e.options.onEnter?.(this.event("entering", e, "queued")), this.after(e, this.motionDelay(this.config.enterDuration), () => {
				this.move(e, "visible", "visible"), this.announceToast(e), e.options.onVisible?.(this.event("visible", e, "entering")), e.paused.size ? this.move(e, "paused", "paused") : this.startTimer(e);
			}));
		}, n = e.options.beforeShow;
		if (!n) return t();
		e.vetting = !0, this.runHook(e, n, void 0, (n, r) => {
			e.vetting = !1, r ? this.remove(e.snapshot.id, { reason: "cancelled" }) : (n && this.update(e.snapshot.id, n), t());
		});
	}
	runHook(e, t, n, r) {
		let i = !1, a = !1, o = (e) => {
			a || (a = !0, this.clock.clearTimeout(l), r(e, i));
		}, s = (e) => {
			c("WT-W003", `a hook failed (${String(e)}); continuing.`), o(void 0);
		}, l = this.clock.setTimeout(() => s("timeout"), this.config.hookTimeout);
		try {
			let r = t({
				toast: e.snapshot,
				reason: n,
				preventDefault: () => {
					i = !0;
				}
			});
			r instanceof Promise ? r.then(o, s) : o(r);
		} catch (e) {
			s(e);
		}
	}
	after(e, t, n) {
		this.clock.clearTimeout(e.phase), t <= 0 ? n() : e.phase = this.clock.setTimeout(n, t);
	}
	startTimer(e, t = "start") {
		this.stopTimer(e), Number.isFinite(e.remaining) && (e.startedAt = this.clock.now(), this.timer(t, e), e.timer = this.clock.setTimeout(() => {
			e.timer = void 0, e.remaining = 0, this.timer("timeout", e), this.dismiss(e.snapshot.id, { reason: "timeout" });
		}, e.remaining));
	}
	stopTimer(e) {
		e.timer !== void 0 && (this.clock.clearTimeout(e.timer), e.timer = void 0, e.remaining = Math.max(0, e.remaining - (this.clock.now() - e.startedAt)));
	}
	restart(e) {
		let t = e.snapshot.state === "visible";
		this.stopTimer(e), e.remaining = e.snapshot.duration, t && this.startTimer(e, "reset");
	}
	exit(e, t) {
		if (e.snapshot.state === "queued") return this.destroyItem(e, t);
		this.stopTimer(e), e.close = t, e.options.syncDismiss && t.reason !== "synced" && this.history.broadcastDismiss(e.snapshot.id);
		let n = e.snapshot.state;
		this.move(e, "exiting", "exiting", t.reason), e.options.onExit?.(this.event("exiting", e, n)), this.after(e, this.motionDelay(this.config.exitDuration), () => this.destroyItem(e, t));
	}
	destroyItem(e, t) {
		this.stopTimer(e), this.clock.clearTimeout(e.phase), this.clock.clearTimeout(e.expiry);
		let n = e.snapshot.state;
		n !== "queued" && this.history.record(e.snapshot, q(t.reason), {
			history: e.options.history,
			redact: e.options.historyRedact,
			sensitive: e.options.sensitive
		}), this.items.delete(e.snapshot.id), this.saveRestorable(), this.traces.delete(e.snapshot.id), this.move(e, "removed", "removed", t.reason), e.options.onRemoved?.(this.event("removed", e, n)), e.resolve(t), this.promote();
	}
	move(e, t, n, r) {
		let i = e.snapshot.state;
		e.snapshot = Object.freeze({
			...e.snapshot,
			state: t
		}), this.fire(n, e, i, { reason: r }), this.changed();
	}
	event(e, t, n, r = {}) {
		return {
			name: e,
			id: t.snapshot.id,
			from: n,
			to: t.snapshot.state,
			reason: t.close?.reason,
			timestamp: this.clock.now(),
			snapshot: t.snapshot,
			...r
		};
	}
	fire(e, t, n, r = {}) {
		for (let i of this.listeners.get(e) ?? []) try {
			i(this.event(e, t, n, r));
		} catch (t) {
			c("WT-W011", `a ${e} listener failed (${String(t)}).`);
		}
	}
	changed() {
		this.dirty = !0, this.notifying || (this.notifying = !0, queueMicrotask(() => {
			this.notifying = !1;
			for (let e of this.subscribers) e();
		}));
	}
};
function Z() {
	return [...Y.values()].map((e) => e.getDebugState());
}
function xe(e = {}) {
	let t = Z(), n = {
		toasters: t.length,
		toasts: t.reduce((e, t) => e + t.toasts.length, 0),
		timers: t.reduce((e, t) => e + t.timers, 0),
		details: t.filter((e) => e.toasts.length || e.timers)
	};
	for (let e of [...Y.values()]) e.destroy();
	if (Y.clear(), L.clear(), G.clear(), U.clear(), e.assertClean && (n.toasts || n.timers)) throw Error(`WarToast leak: ${n.toasts} toast(s) and ${n.timers} timer(s) were left behind.`);
	return n;
}
function Q(e = {}) {
	let { id: t = "default", ...n } = e, r = Y.get(t);
	return r ? r.configure(n) : Y.set(t, r = new be(t, n)), r;
}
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
	for (let e of /* @__PURE__ */ "update.dismiss.remove.dismissGroup.updateGroup.dismissAll.pause.resume.getPauseReasons.pauseQueue.resumeQueue.extend.getRemaining.getState.isActive.getAll.find.getQueue.getSnapshot.subscribe.on.off.once.onDismissed.onAction.announce.getHistory.getEntry.subscribeHistory.getUnreadCount.markRead.markUnread.markAllRead.clearHistory.removeEntry.promise".split(".")) r[e] = (...n) => {
		let r = t();
		return r[e].apply(r, n);
	};
	return r;
}
var Se = $();
export { d as A, w as C, v as D, h as E, l as F, s as I, c as L, f as M, n as N, _ as O, a as P, S, ae as T, O as _, pe as a, C as b, Se as c, R as d, M as f, I as g, P as h, Z as i, m as j, u as k, $ as l, j as m, z as n, fe as o, N as p, he as r, xe as s, Q as t, me as u, D as v, y as w, T as x, se as y };
