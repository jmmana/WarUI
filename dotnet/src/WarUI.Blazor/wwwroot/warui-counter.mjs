import { r as e } from "./warui-lit.mjs";
import { a as t } from "./warui-lit-html.mjs";
import { n, r } from "./warui-text-box-logic.mjs";
// packages/components/dist/components/text-box/features/counter.js
var i = e`
  .counter {
    text-align: end;
    font-variant-numeric: var(
      --war-textbox-counter-font-variant-numeric,
      tabular-nums
    );
  }
  .counter[data-state='warning'] {
    color: var(--war-color-warning, Mark);
  }
  .counter[data-state='over'] {
    color: var(--war-color-danger, Mark);
    font-weight: 600;
  }
`;
function a(e) {
	let t = e.text;
	return n(e.ignoreWhitespace ? t.replace(/\s/g, "") : t, e.countMode);
}
function o(e) {
	return n(e, "word");
}
function s(e, n, i) {
	let a = e.length, o = e.countMode === "word" ? e.maxWords : e.maxLength, s = r(a, o), c = o !== void 0 && a < o * e.counterThreshold, l = (t) => e.localizedCounter ? new Intl.NumberFormat(i).format(t) : String(t), u = e.counterFormatter?.(a, o) ?? (o === void 0 ? l(a) : e.counter === "remaining" ? l(o - a) : `${l(a)} / ${l(o)}`);
	return t`<div
    id=${`${n}-counter`}
    class="counter"
    part="counter"
    data-state=${s}
    ?hidden=${c}
  >
    <bdi>${u}</bdi>
  </div>`;
}
export { a as length, s as render, r as state, i as styles, o as words };
