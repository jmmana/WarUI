// packages/components/dist/components/alert/rules.js
var e = {
	error: 4,
	warning: 3,
	success: 2,
	info: 1,
	neutral: 0
}, t = /* @__PURE__ */ new Map();
function n() {
	try {
		return globalThis.localStorage;
	} catch {
		return;
	}
}
var r = (e) => {
	try {
		return n()?.getItem(e) ?? null;
	} catch {
		return null;
	}
}, i = (e, t) => {
	try {
		t === null ? n()?.removeItem(e) : n()?.setItem(e, t);
	} catch {}
}, a = class {
	host;
	storeOff;
	subscribed;
	groupName = "";
	windowTimer;
	escalateTimer;
	escalationDone = !1;
	deferred = !0;
	deferStarted = "";
	cancelDefer;
	channel;
	channelName = "";
	flag;
	flagRequest = "";
	counted = !1;
	selection = {};
	constructor(e) {
		this.host = e, e.addController(this);
	}
	get time() {
		return this.host.now?.() ?? Date.now();
	}
	get countKey() {
		return `war-alert:shows:${this.host.suppressionKey || this.host.id}`;
	}
	get suppressKey() {
		return `war-alert:suppressed:${this.host.suppressionKey || this.host.id}`;
	}
	get showCount() {
		return Number(r(this.countKey)) || 0;
	}
	resetShowCount() {
		i(this.countKey, null), this.counted = !1, this.host.requestUpdate();
	}
	isSuppressed() {
		return r(this.suppressKey) !== null;
	}
	suppress(e) {
		i(this.suppressKey, e ? "1" : null), this.host.requestUpdate();
	}
	showNow() {
		this.cancelDefer?.(), this.cancelDefer = void 0, this.deferred = !1, this.host.requestUpdate();
	}
	cancelEscalation() {
		clearTimeout(this.escalateTimer), this.escalateTimer = void 0, this.escalationDone = !0;
	}
	inWindow() {
		let e = Date.parse(this.host.visibleFrom), t = Date.parse(this.host.visibleUntil), n = this.time;
		return !(n < e) && !(n > t);
	}
	ownAllowed() {
		let e = this.host;
		return !(e.when === !1 || e.visible === !1 || this.selection.visible === !1 || e.suppressible && this.isSuppressed() || !this.inWindow() || e.maxShows > 0 && !this.counted && this.showCount >= e.maxShows || e.frequency > 0 && !this.counted && this.time - Number(r(`${this.countKey}:last`)) < e.frequency || e.deferUntil !== "none" && this.deferred || (e.featureFlag || e.experimentVariant) && !(this.flag ?? !1));
	}
	get blocked() {
		if (!this.ownAllowed()) return !0;
		let { group: n, groupPolicy: r } = this.host;
		if (!n || r === "all") return !1;
		let i = [...t.get(n) ?? []].filter((e) => e.host.open && e.ownAllowed());
		return r === "highest-severity" && i.sort((t, n) => (e[n.host.severity ?? "info"] ?? 1) - (e[t.host.severity ?? "info"] ?? 1)), i.length > 0 && i[0] !== this;
	}
	hostUpdate() {
		this.syncStore(), this.syncDefer(), this.syncFlag(), this.syncGroup();
	}
	hostUpdated() {
		let e = this.host, t = e.open && !this.blocked;
		t && !this.counted && (e.maxShows > 0 || e.frequency > 0) && (this.counted = !0, i(this.countKey, String(this.showCount + 1)), i(`${this.countKey}:last`, String(this.time))), e.open || (this.counted = !1), this.syncWindow(), this.syncEscalation(t), this.syncChannel();
	}
	hostDisconnected() {
		clearTimeout(this.windowTimer), clearTimeout(this.escalateTimer), this.escalateTimer = void 0, this.storeOff?.(), this.storeOff = this.subscribed = void 0, this.cancelDefer?.(), this.cancelDefer = void 0, this.deferStarted = "", this.channel?.close(), this.channel = void 0, this.channelName = "", t.get(this.groupName)?.delete(this), this.notifyGroup(), this.groupName = "";
	}
	broadcast(e) {
		this.channel?.postMessage({ type: e });
	}
	syncStore() {
		let { store: e, select: t } = this.host;
		e !== this.subscribed && (this.storeOff?.(), this.subscribed = e, this.storeOff = e?.subscribe(() => this.host.requestUpdate()));
		let n = e && t ? t(e.getState()) : {};
		for (let e of [
			"severity",
			"heading",
			"description"
		]) {
			let t = n[e];
			t !== void 0 && t !== this.selection[e] && (this.host[e] = t);
		}
		this.selection = n;
	}
	syncDefer() {
		let { deferUntil: e, deferCondition: t } = this.host;
		if (e === this.deferStarted) return;
		this.cancelDefer?.(), this.cancelDefer = void 0, this.deferStarted = e, this.deferred = e !== "none";
		let n = () => this.showNow(), r = this.host.ownerDocument.defaultView;
		if (e === "idle") {
			let e = setTimeout(n, 200);
			this.cancelDefer = () => clearTimeout(e);
		} else if (e === "interaction" && r) {
			let e = ["pointerdown", "keydown"];
			for (let t of e) r.addEventListener(t, n);
			this.cancelDefer = () => {
				for (let t of e) r.removeEventListener(t, n);
			};
		} else if (e === "custom") {
			let e = setInterval(() => {
				(t?.() ?? this.host.deferCondition?.()) && n();
			}, 100);
			this.cancelDefer = () => clearInterval(e);
		}
	}
	syncFlag() {
		let { featureFlag: e, experimentVariant: t, flagProvider: n, flagFallback: r } = this.host;
		if (!e && !t) return;
		let i = `${e}|${t}|${String(!!n)}`;
		if (i === this.flagRequest) return;
		this.flagRequest = i;
		let a = (e) => {
			i === this.flagRequest && (this.flag = t ? e === t : e === !0, this.host.requestUpdate());
		}, o = () => {
			this.flag = r, this.host.requestUpdate();
		};
		if (!n) this.flag = r;
		else try {
			let t = n(e);
			t instanceof Promise ? (this.flag = void 0, t.then(a, o)) : a(t);
		} catch {
			o();
		}
	}
	notifyGroup() {
		for (let e of t.get(this.groupName) ?? []) e !== this && e.host.requestUpdate();
	}
	syncGroup() {
		if (this.host.group !== this.groupName) {
			if (t.get(this.groupName)?.delete(this), this.notifyGroup(), this.groupName = this.host.group, this.groupName) {
				let e = t.get(this.groupName) ?? /* @__PURE__ */ new Set();
				t.set(this.groupName, e.add(this)), this.notifyGroup();
			}
			this.lastGroupState = "";
		}
		if (!this.groupName) return;
		let e = `${this.host.open}|${this.host.severity}|${this.ownAllowed()}`;
		e !== this.lastGroupState && (this.lastGroupState = e, this.notifyGroup());
	}
	lastGroupState = "";
	syncWindow() {
		clearTimeout(this.windowTimer);
		let e = this.time, t = [this.host.visibleFrom, this.host.visibleUntil].map((e) => Date.parse(e)).filter((t) => t >= e).sort((e, t) => e - t)[0];
		t !== void 0 && (this.windowTimer = setTimeout(() => this.host.requestUpdate(), Math.min(t - e + 1, 2 ** 31 - 1)));
	}
	syncEscalation(e) {
		let { escalateAfter: t, escalatedSeverity: n } = this.host;
		!e || !(t > 0) || !n ? (clearTimeout(this.escalateTimer), this.escalateTimer = void 0) : this.escalateTimer || this.escalationDone || (this.escalateTimer = setTimeout(() => {
			this.escalationDone = !0, this.host.severity = n, this.host.emitRule("escalate", { severity: n });
		}, t));
	}
	syncChannel() {
		let { syncAcrossTabs: e, broadcastKey: t, id: n } = this.host, r = e ? `war-alert:${t || n}` : "";
		r !== this.channelName && (this.channel?.close(), this.channel = void 0, this.channelName = r, r && typeof BroadcastChannel < "u" && (this.channel = new BroadcastChannel(r), this.channel.onmessage = (e) => {
			e.data.type === "dismiss" ? this.host.dismiss() : this.host.show();
		}));
	}
}, o = /* @__PURE__ */ new WeakMap();
function s(e) {
	let t = o.get(e);
	return t || (t = new a(e), o.set(e, t)), t;
}
export { s as controller };
