import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import { n, t as r } from "./warui-grouping-index.mjs";
// packages/components/dist/components/data-list/features/indexbar.js
function i(i) {
	if (!i.indexBar || !i.groupTree.length) return t;
	let a = n(i.groupTree, {
		locale: i.groupLocale,
		alphabet: i.indexAlphabet ?? (i.groupTree.length > 0 ? void 0 : r)
	});
	return e`<nav class="index-bar" aria-label="Index">
    ${a.map((t) => e`<button
          type="button"
          class="index-letter"
          ?disabled=${t.disabled}
          aria-label=${`Jump to ${t.letter}`}
          @click=${() => i.jumpToLetter(t.letter)}
        >
          ${t.letter}
        </button>`)}
  </nav>`;
}
export { i as render };
