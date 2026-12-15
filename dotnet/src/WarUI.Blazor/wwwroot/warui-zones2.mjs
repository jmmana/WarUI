import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { a as n, s as r, t as i } from "./warui-zone.mjs";
import { a, c as o, d as s, f as c, i as l, l as u, n as d, o as f, r as p, s as m, t as h, u as g } from "./warui-zones.mjs";
// packages/components/dist/components/date-time-picker/zones-ui.js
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
		let e = this.host.displayTimeZone ?? this.host.timeZone, t = u(e, this.host.timeZoneFallback ?? "UTC", this.previous);
		return !t.valid && this.lastBad !== e && (this.lastBad = e, queueMicrotask(() => this.emit("invalid-time-zone", {
			zone: e,
			fallback: t.zone
		}))), t.valid && (this.previous = t.zone), t.zone;
	}
	valueZone() {
		return this.host.valueTimeZone === void 0 ? this.displayZone() : u(this.host.valueTimeZone, "UTC", this.displayZone()).zone;
	}
	capture(e) {
		if (typeof e != "string") return;
		this.inbound = e;
		let t = f(e);
		t?.offset !== void 0 && t.offset !== null && (this.preservedOffset = t.offset);
	}
	express(e) {
		let t = this.host.valueMode;
		if (t) return this.host.preserveInboundFormat && this.inbound !== void 0 && f(this.inbound)?.instant === e ? this.inbound : l(e, {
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
	options() {
		let e = this.host.zoneInstant() ?? 0, t = [...this.host.zoneChoices ?? p], n = c(t, e, {
			groupBy: this.host.zoneGroupBy ?? "none",
			...this.host.zoneLabelFormatter ? { labelFormatter: this.host.zoneLabelFormatter } : {}
		});
		return this.host.zoneSearch ? g(n, this.query) : n;
	}
	select(e) {
		let t = this.displayZone(), r = this.host.zoneInstant();
		if (this.host.displayTimeZone = e, this.host.zoneChangePolicy === "keep-wall" && r !== null) {
			let i = d(r, t, n(e), "keep-wall", { ...this.host.gapPolicy ? { gap: this.host.gapPolicy } : {} });
			i.instant !== null && this.host.setZoneInstant(i.instant);
		}
	}
	changed(e) {
		let t = u(e, "UTC").zone, n = this.displayZone();
		t !== n && (this.emit("display-time-zone-change", {
			from: t,
			to: n
		}), this.tell("zoneChanged", {}));
	}
	offsetAt(e, t) {
		return m(e, t, this.host.timeZoneProvider, (e) => this.emit("provider-error", {
			error: String(e),
			zone: t
		}));
	}
	tell(e, t) {
		if (!this.host.announceAdjustments) return;
		let n = h(e, {
			...t,
			zone: this.displayZone()
		}, {
			...this.host.announcementVerbosity ? { verbosity: this.host.announcementVerbosity } : {},
			...this.host.zoneMessages ? { messages: this.host.zoneMessages } : {}
		});
		this.host.announceZone(n);
	}
	pickWall(e) {
		let t = this.displayZone(), n = (e) => new Date(e).toISOString().slice(11, 16);
		if (this.host.overlapPolicy === "prompt" && r(e, t, "earlier") !== r(e, t, "later")) return this.pending = e, this.emit("overlap-prompt", {
			wall: e,
			choices: ["earlier", "later"]
		}), "prompt";
		let i = this.host.overlapPolicy === "prompt" ? "earlier" : this.host.overlapPolicy, a = o(e, t, {
			...this.host.gapPolicy ? { gap: this.host.gapPolicy } : {},
			...i ? { overlap: i } : {}
		});
		if (a.action === "rejected") return this.emit("invalid-change", {
			reason: a.status === "gap" ? "nonexistent-time" : "ambiguous-time",
			wall: e
		}), this.tell("rejected", { requested: n(e) }), a;
		if (a.instant !== null && this.host.setZoneInstant(a.instant, a.action === "later" ? "later" : void 0), a.action !== "none") {
			this.emit("dst-resolved", {
				status: a.status,
				action: a.action,
				requested: e,
				resolved: a.wall
			});
			let t = a.status === "gap" ? this.host.gapPolicy === "backward" ? "gapBackward" : "gapForward" : a.action === "later" ? "overlapLater" : "overlapEarlier";
			this.tell(t, {
				requested: n(e),
				time: n(a.wall ?? e)
			});
		}
		return a;
	}
	choose(e) {
		if (this.pending === null) return;
		let t = this.pending;
		this.pending = null;
		let n = r(t, this.displayZone(), e);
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
		let t = s(e, this.host.abbreviationMap);
		if (t.offset === null && t.zone === null) return {
			text: t.text,
			shift: null
		};
		let n = this.displayZone();
		return {
			text: t.text,
			shift: (e) => {
				let a = t.offset === null ? r(e, t.zone ?? n) : e - t.offset * 6e4;
				return i(a, n);
			}
		};
	}
	render() {
		let n = this.host;
		if (!n.showOffsetLabel && !n.showZoneSelector) return t;
		let r = n.zoneInstant() ?? 0, i = this.displayZone(), o = n.showOffsetLabel ? e`<span part="offset-label" dir="ltr" data-zone=${i}
          >${a(this.offsetAt(r, i), n.offsetLabelFormat ?? "short", n.offsetLabelRounding ?? "round")}</span
        >` : t, s = /* @__PURE__ */ new Map();
		if (n.showZoneSelector) for (let e of this.options()) {
			let t = s.get(e.group) ?? [];
			t.push(e), s.set(e.group, t);
		}
		let c = (t) => e`<option value=${t.id} ?selected=${t.id === i}>
        ${t.label}
      </option>`, l = n.showZoneSelector ? e`${n.zoneSearch ? e`<input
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
            ${[...s].map(([t, n]) => t === "" ? n.map(c) : e`<optgroup label=${t}>${n.map(c)}</optgroup>`)}
          </select>` : t;
		return e`<div part="zone-extras">${o}${l}</div>`;
	}
}, v = /* @__PURE__ */ new WeakMap();
function y(e) {
	let t = v.get(e);
	return t || (t = new _(e, (t, n) => e.emit(t, n)), v.set(e, t)), t;
}
function b(e) {
	y(e).capture(e.value ?? e.defaultValue), e.syncZoneConfig();
}
function x(e) {
	return y(e).render();
}
export { y as controllerFor, l as expressInstant, b as mount, x as render };
