import { r as e } from "./warui-lit.mjs";
import { Vm as t } from "./warui-dist.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { n as i, r as a } from "./warui-progress-util.mjs";
// packages/components/dist/components/progress-bar/features/lists.js
var o = e`
  .steps {
    display: flex;
    gap: var(--war-space-xs);
    margin: var(--war-space-xs) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--war-font-size-sm);
  }
  .steps li {
    flex: 1;
    min-inline-size: 0;
  }
  .steps [aria-current] {
    font-weight: var(--war-font-weight-semibold);
  }
  .swatch {
    display: inline-block;
    inline-size: 0.75em;
    block-size: 0.75em;
    margin-inline-end: var(--war-space-xs);
  }
`;
function s(e) {
	let t = e, n = [[e.name || t.accessibleName, t.valueText]];
	for (let r of i(e.segments)) n.push([r.label ?? "", t.number(r.value)]);
	for (let r of i(e.markers)) n.push([r.label ?? "", t.number(r.value)]);
	return n;
}
function c(e) {
	let o = e, c = i(e.steps), l = i(e.segments), u = l.map((e, t) => ({
		part: e,
		index: t
	}));
	if (e.sortLegend) {
		let e = new Intl.Collator(o.localize.locale, { numeric: !0 });
		u.sort((t, n) => e.compare(t.part.label ?? "", n.part.label ?? ""));
	}
	return n`
    ${c.some((e) => e.label) ? n`<ol class="steps">
            ${c.map((t, i) => n`<li
                  aria-current=${i + 1 === e.currentStep ? "step" : r}
                >
                  <bdi>${t.label}</bdi>
                  <small>${t.description}</small>
                </li>`)}
          </ol>` : r}
    ${e.legend && l.length ? n`<ul class="legend" part="legend">
            ${u.map(({ part: e, index: r }) => n`<li>
                  <span
                    class="swatch"
                    ${a({ "background-color": t(e.color, r) })}
                  ></span>
                  <bdi>${e.label}</bdi> ${o.number(e.value)}
                </li>`)}
          </ul>` : r}
    ${e.textAlternative ? n`<table class="sr-only">
            <caption>
              ${o.text("progressBarData")}
            </caption>
            <tr>
              <th>${o.text("progressBarName")}</th>
              <th>${o.text("progressBarAmount")}</th>
            </tr>
            ${s(e).map(([e, t]) => n`<tr>
                  <th scope="row">${e}</th>
                  <td>${t}</td>
                </tr>`)}
          </table>` : r}
  `;
}
export { c as render, o as styles };
