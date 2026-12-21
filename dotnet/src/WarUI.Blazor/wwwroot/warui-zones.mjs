import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { A as n, C as r, E as i, d as a, f as o, l as s, o as c, p as l, t as u, u as d, w as f, x as p } from "./warui-zone-clock-log.mjs";
import { a as m, s as h, t as g } from "./warui-zone.mjs";
// packages/components/dist/components/date-time-picker/zone-controller-state.js
var _ = class {
	host;
	emit;
	preservedOffset = null;
	inbound;
	pending = null;
	lastBad;
	previous;
	query = "";
	constructor(e, t) {
		this.host = e, this.emit = t;
	}
	displayZone() {
		let e = this.host.displayTimeZone ?? this.host.timeZone, t = n(e, this.host.timeZoneFallback ?? "UTC", this.previous);
		return !t.valid && this.lastBad !== e && (this.lastBad = e, queueMicrotask(() => this.emit("invalid-time-zone", {
			zone: e,
			fallback: t.zone
		}))), t.valid && (this.previous = t.zone), t.zone;
	}
	valueZone() {
		return this.host.valueTimeZone === void 0 ? this.displayZone() : n(this.host.valueTimeZone, "UTC", this.displayZone()).zone;
	}
	capture(e) {
		if (typeof e != "string") return;
		this.inbound = e;
		let t = r(e);
		t?.offset !== void 0 && t.offset !== null && (this.preservedOffset = t.offset);
	}
	express(e) {
		let t = this.host.valueMode;
		if (t) return this.host.preserveInboundFormat && this.inbound !== void 0 && r(this.inbound)?.instant === e ? this.inbound : p(e, {
			mode: t,
			displayZone: this.displayZone(),
			valueZone: this.valueZone(),
			preservedOffset: this.preservedOffset
		});
	}
	detail(e) {
		return e === null || !this.host.valueMode ? {} : {
			zoned: this.express(e),
			displayTimeZone: this.displayZone(),
			valueTimeZone: this.valueZone()
		};
	}
	offsetAt(e, t) {
		return s(e, t, this.host.timeZoneProvider, (e) => this.emit("provider-error", {
			error: String(e),
			zone: t
		}));
	}
}, v = class extends _ {
	options() {
		let e = this.host.zoneInstant() ?? 0, t = [...this.host.zoneChoices ?? c], n = o(t, e, {
			groupBy: this.host.zoneGroupBy ?? "none",
			...this.host.zoneLabelFormatter ? { labelFormatter: this.host.zoneLabelFormatter } : {}
		});
		return this.host.zoneSearch ? d(n, this.query) : n;
	}
	select(e) {
		let t = this.displayZone(), n = this.host.zoneInstant();
		if (this.host.displayTimeZone = e, this.host.zoneChangePolicy === "keep-wall" && n !== null) {
			let r = l(n, t, m(e), "keep-wall", { ...this.host.gapPolicy ? { gap: this.host.gapPolicy } : {} });
			r.instant !== null && this.host.setZoneInstant(r.instant);
		}
	}
	changed(e) {
		let t = n(e, "UTC").zone, r = this.displayZone();
		t !== r && (this.emit("display-time-zone-change", {
			from: t,
			to: r
		}), this.tell("zoneChanged", {}));
	}
	tell(e, t) {
		if (!this.host.announceAdjustments) return;
		let n = u(e, {
			...t,
			zone: this.displayZone()
		}, {
			...this.host.announcementVerbosity ? { verbosity: this.host.announcementVerbosity } : {},
			...this.host.zoneMessages ? { messages: this.host.zoneMessages } : {}
		});
		this.host.announceZone(n);
	}
}, y = class extends v {
	pickWall(e) {
		let t = this.displayZone(), n = (e) => new Date(e).toISOString().slice(11, 16);
		if (this.host.overlapPolicy === "prompt" && h(e, t, "earlier") !== h(e, t, "later")) return this.pending = e, this.emit("overlap-prompt", {
			wall: e,
			choices: ["earlier", "later"]
		}), "prompt";
		let r = this.host.overlapPolicy === "prompt" ? "earlier" : this.host.overlapPolicy, i = f(e, t, {
			...this.host.gapPolicy ? { gap: this.host.gapPolicy } : {},
			...r ? { overlap: r } : {}
		});
		return i.action === "rejected" ? (this.emit("invalid-change", {
			reason: i.status === "gap" ? "nonexistent-time" : "ambiguous-time",
			wall: e
		}), this.tell("rejected", { requested: n(e) }), i) : (i.instant !== null && this.host.setZoneInstant(i.instant, i.action === "later" ? "later" : void 0), i.action !== "none" && this.announceResolution(e, i), i);
	}
	announceResolution(e, t) {
		let n = (e) => new Date(e).toISOString().slice(11, 16);
		this.emit("dst-resolved", {
			status: t.status,
			action: t.action,
			requested: e,
			resolved: t.wall
		});
		let r = t.status === "gap" ? this.host.gapPolicy === "backward" ? "gapBackward" : "gapForward" : t.action === "later" ? "overlapLater" : "overlapEarlier";
		this.tell(r, {
			requested: n(e),
			time: n(t.wall ?? e)
		});
	}
	choose(e) {
		if (this.pending === null) return;
		let t = this.pending;
		this.pending = null;
		let n = h(t, this.displayZone(), e);
		return this.host.setZoneInstant(n, e), this.emit("dst-resolved", {
			status: "overlap",
			action: e,
			requested: t,
			resolved: t
		}), this.tell(e === "later" ? "overlapLater" : "overlapEarlier", {
			requested: new Date(t).toISOString().slice(11, 16),
			time: new Date(t).toISOString().slice(11, 16)
		}), {
			instant: n,
			status: "overlap",
			action: e,
			wall: t
		};
	}
	convertTyped(e) {
		if (!this.host.allowZoneInInput) return {
			text: e,
			shift: null
		};
		let t = a(e, this.host.abbreviationMap);
		if (t.offset === null && t.zone === null) return {
			text: t.text,
			shift: null
		};
		let n = this.displayZone();
		return {
			text: t.text,
			shift: (e) => {
				let r = t.offset === null ? h(e, t.zone ?? n) : e - t.offset * 6e4;
				return g(r, n);
			}
		};
	}
}, b = class extends y {
	renderOffsetLabel(n, r) {
		let a = this.host;
		return a.showOffsetLabel ? e`<span part="offset-label" dir="ltr" data-zone=${r}
          >${i(this.offsetAt(n, r), a.offsetLabelFormat ?? "short", a.offsetLabelRounding ?? "round")}</span
        >` : t;
	}
	groupZoneOptions() {
		let e = this.host, t = /* @__PURE__ */ new Map();
		if (e.showZoneSelector) for (let e of this.options()) {
			let n = t.get(e.group) ?? [];
			n.push(e), t.set(e.group, n);
		}
		return t;
	}
	render() {
		let n = this.host;
		if (!n.showOffsetLabel && !n.showZoneSelector) return t;
		let r = n.zoneInstant() ?? 0, i = this.displayZone(), a = this.renderOffsetLabel(r, i), o = this.groupZoneOptions(), s = (t) => e`<option value=${t.id} ?selected=${t.id === i}>
        ${t.label}
      </option>`, c = n.showZoneSelector ? e`${n.zoneSearch ? e`<input
                  part="zone-search"
                  type="search"
                  aria-label="Search time zones"
                  @input=${(e) => {
			this.query = e.target.value, n.requestUpdate();
		}}
                />` : t}
          <select
            part="zone-select"
            aria-label="Time zone"
            @change=${(e) => this.select(e.target.value)}
          >
            ${[...o].map(([t, n]) => t === "" ? n.map(s) : e`<optgroup label=${t}>${n.map(s)}</optgroup>`)}
          </select>` : t;
		return e`<div part="zone-extras">${a}${c}</div>`;
	}
}, x = /* @__PURE__ */ new WeakMap();
function S(e) {
	let t = x.get(e);
	return t || (t = new b(e, (t, n) => e.emit(t, n)), x.set(e, t)), t;
}
function C(e) {
	S(e).capture(e.value ?? e.defaultValue), e.syncZoneConfig();
}
function w(e) {
	return S(e).render();
}
export { S as controllerFor, p as expressInstant, C as mount, w as render };
