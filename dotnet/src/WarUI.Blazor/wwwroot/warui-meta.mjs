import "./warui-lit.mjs";
import { Km as e, qm as t } from "./warui-dist.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
// packages/components/dist/components/progress-bar/features/meta.js
function i(i) {
	let a = i, o = [], { max: s, now: c } = a.range, { locale: l } = a.localize;
	i.showElapsed && o.push(a.text("progressBarElapsed", { time: e(a.clock() - a.startedAt, l) }));
	let u = i.showEta && c < s && i.status === "active" ? t(a.samples, s) : null;
	if (u) {
		let t = a.number(u.speed, { maximumFractionDigits: 1 });
		o.push(a.text("progressBarRemaining", { time: e(u.remaining, l) }), a.text("progressBarFinish", { time: new Intl.DateTimeFormat(l, { timeStyle: "short" }).format(a.clock() + u.remaining) }), a.text("progressBarSpeed", { speed: i.unit ? `${t} ${i.unit}` : t }));
	}
	return i.remainingItems !== null && o.push(a.text("progressBarLeft", { count: i.remainingItems })), i.previous !== null && o.push(a.delta(c - i.previous)), o.length ? n`<div class="meta">
        ${o.map((e) => n`<span>${e}</span>`)}
      </div>` : r;
}
export { i as render };
