import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { i as n } from "./warui-tour-markdown.mjs";
// packages/components/dist/components/tour/features/panels.js
function r(t, n, r) {
	return e`<button
    type="button"
    @click=${() => {
		r(), t.requestUpdate();
	}}
  >
    ${n}
  </button>`;
}
function i(i) {
	let a = i.tasks;
	if (!a.length) return t;
	let o = a.filter((e) => e.done).length;
	return e`<div class="panel" part="checklist">
    <progress max=${a.length} value=${o}></progress>
    <span>${i.text("tourTasks", {
		done: o,
		count: a.length
	})}</span>
    <ul>
      ${a.map((a) => e`<li>
            <span aria-hidden="true">${a.done ? "✓" : "○"}</span>
            ${a.tour ? r(i, a.label, () => i.start(a.tour, "button")) : a.href && n(a.href) ? e`<a href=${a.href}>${a.label}</a>` : a.label}
            ${a.done ? e`<small>${i.text("tourDone")}</small>` : t}
          </li>`)}
    </ul>
  </div>`;
}
function a(n) {
	return !n.paths || n.opened ? t : e`<div
    class="row"
    role="group"
    aria-label=${n.text("tourChoosePath")}
  >
    <span>${n.text("tourChoosePath")}</span>
    ${n.paths.map((e) => r(n, e.label, () => n.choosePath(e.id)))}
  </div>`;
}
function o(n) {
	return n.launcher || n.announcements ? e`<div class="row">
    ${n.launcher ? r(n, n.text("tourHelp"), () => n.panel = n.panel === "launcher" ? null : "launcher") : t}
    ${n.announcements ? r(n, e`${n.text("tourNews")}
            ${n.unread ? e`<span class="badge">${n.format(n.unread)}</span>` : t}`, () => {
		n.panel = n.panel === "news" ? null : "news", n.saved.read = n.announcements.map((e) => e.id), n.save();
	}) : t}
  </div>` : t;
}
function s(n) {
	if (n.panel !== "launcher") return t;
	let i = Object.entries({
		...n.tours,
		...n.registry
	}).filter(([, e]) => (!e.page || e.page === n.page) && !n.allowed(e.audience));
	return e`<ul class="panel">
    ${i.map(([i, a]) => e`<li>
          ${r(n, a.title ?? i, () => n.start(i, "button"))}
          ${n.isCompleted(i) ? e`<small>✓ ${n.text("tourDone")}</small>` : t}
        </li>`)}
  </ul>`;
}
function c(n) {
	return n.panel === "news" ? e`<ul class="panel">
    ${(n.announcements ?? []).map((i) => e`<li>
          <strong>${i.title}</strong>
          ${i.date ? e`<small>${n.format(new Date(i.date))}</small>` : t}
          <p>${i.text}</p>
          ${i.tour ? r(n, n.text("tourTry"), () => n.start(i.tour, "button")) : t}
        </li>`)}
  </ul>` : t;
}
function l(n) {
	return n.prompt ? e`<div class="banner row" role="status">
    <span
      >${n.prompt === "remind" ? n.text("tourRemind") : n.discovery.title}</span
    >
    ${n.prompt === "remind" ? r(n, n.text("tourResume"), () => n.resume()) : n.discovery.tour ? r(n, n.text("tourTry"), () => n.start(n.discovery.tour, "button")) : t}
    ${r(n, n.text("tourSnooze"), () => n.dismissPrompt(!1))}
    ${r(n, n.text("tourStopReminding"), () => n.dismissPrompt(!0))}
  </div>` : t;
}
function u(n) {
	return n.asking ? e`<div class="row" role="group" aria-label=${n.feedback}>
    <span>${n.feedback}</span>
    ${["yes", "no"].map((e) => r(n, n.text(e === "yes" ? "tourYes" : "tourNo"), () => {
		n.asking = !1, n.send("feedback", {
			tour: n.tour,
			answer: e
		});
	}))}
  </div>` : t;
}
function d(n) {
	let r = n;
	return e`${i(r)}
  ${a(r)}
  ${o(r)}
  ${s(r)}
  ${c(r)}
  ${l(r)}
  ${r.celebration ? e`<div class="celebrate" role="status">★ ${r.celebration}</div>` : t}
  ${u(r)}`;
}
export { d as render };
