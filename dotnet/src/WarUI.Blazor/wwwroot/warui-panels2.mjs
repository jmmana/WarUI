import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { c as n } from "./warui-tour-model.mjs";
// packages/components/dist/components/tour/features/panels.js
function r(r) {
	let i = r, a = i.tasks, o = a.filter((e) => e.done).length, s = Object.entries({
		...i.tours,
		...i.registry
	}).filter(([, e]) => (!e.page || e.page === i.page) && !i.allowed(e.audience)), c = (t, n) => e`<button
      type="button"
      @click=${() => {
		n(), i.requestUpdate();
	}}
    >
      ${t}
    </button>`;
	return e`${a.length ? e`<div class="panel" part="checklist">
          <progress max=${a.length} value=${o}></progress>
          <span
            >${i.text("tourTasks", {
		done: o,
		count: a.length
	})}</span
          >
          <ul>
            ${a.map((r) => e`<li>
                  <span aria-hidden="true">${r.done ? "✓" : "○"}</span>
                  ${r.tour ? c(r.label, () => i.start(r.tour, "button")) : r.href && n(r.href) ? e`<a href=${r.href}>${r.label}</a>` : r.label}
                  ${r.done ? e`<small>${i.text("tourDone")}</small>` : t}
                </li>`)}
          </ul>
        </div>` : t}
  ${i.paths && !i.opened ? e`<div
          class="row"
          role="group"
          aria-label=${i.text("tourChoosePath")}
        >
          <span>${i.text("tourChoosePath")}</span>
          ${i.paths.map((e) => c(e.label, () => i.choosePath(e.id)))}
        </div>` : t}
  ${i.launcher || i.announcements ? e`<div class="row">
          ${i.launcher ? c(i.text("tourHelp"), () => i.panel = i.panel === "launcher" ? null : "launcher") : t}
          ${i.announcements ? c(e`${i.text("tourNews")}
                  ${i.unread ? e`<span class="badge"
                          >${i.format(i.unread)}</span
                        >` : t}`, () => {
		i.panel = i.panel === "news" ? null : "news", i.saved.read = i.announcements.map((e) => e.id), i.save();
	}) : t}
        </div>` : t}
  ${i.panel === "launcher" ? e`<ul class="panel">
          ${s.map(([n, r]) => e`<li>
                ${c(r.title ?? n, () => i.start(n, "button"))}
                ${i.isCompleted(n) ? e`<small>✓ ${i.text("tourDone")}</small>` : t}
              </li>`)}
        </ul>` : t}
  ${i.panel === "news" ? e`<ul class="panel">
          ${(i.announcements ?? []).map((n) => e`<li>
                <strong>${n.title}</strong>
                ${n.date ? e`<small
                        >${i.format(new Date(n.date))}</small
                      >` : t}
                <p>${n.text}</p>
                ${n.tour ? c(i.text("tourTry"), () => i.start(n.tour, "button")) : t}
              </li>`)}
        </ul>` : t}
  ${i.prompt ? e`<div class="banner row" role="status">
          <span
            >${i.prompt === "remind" ? i.text("tourRemind") : i.discovery.title}</span
          >
          ${i.prompt === "remind" ? c(i.text("tourResume"), () => i.resume()) : i.discovery.tour ? c(i.text("tourTry"), () => i.start(i.discovery.tour, "button")) : t}
          ${c(i.text("tourSnooze"), () => i.dismissPrompt(!1))}
          ${c(i.text("tourStopReminding"), () => i.dismissPrompt(!0))}
        </div>` : t}
  ${i.celebration ? e`<div class="celebrate" role="status">★ ${i.celebration}</div>` : t}
  ${i.asking ? e`<div class="row" role="group" aria-label=${i.feedback}>
          <span>${i.feedback}</span>
          ${["yes", "no"].map((e) => c(i.text(e === "yes" ? "tourYes" : "tourNo"), () => {
		i.asking = !1, i.send("feedback", {
			tour: i.tour,
			answer: e
		});
	}))}
        </div>` : t}`;
}
export { r as render };
