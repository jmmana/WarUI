import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/masked-input/features/boxes.js
function t(t) {
	let n = t.slotsFor().filter((e) => !e.optional), r = Array.from(t.value);
	return e`<div class="boxes" part="boxes" aria-hidden="true">
    ${n.map((i, a) => e`<span
          class="cell"
          data-group=${n.slice(0, a).filter((e) => e.literal !== void 0).length % 4}
          ?data-literal=${i.literal !== void 0}
          ?data-active=${a === r.length}
          >${t.secret && r[a] && i.token ? "•" : r[a] ?? i.literal ?? ""}</span
        >`)}
  </div>`;
}
export { t as render };
