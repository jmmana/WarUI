import "./warui-lit.mjs";
import { c1 as e } from "./warui-dist.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/panels.js
function r(r, i) {
	return r.showShortcutsHelp ? t`<div
class="help"
part="help"
role="dialog"
aria-label=${i.lbl("shortcuts")}
>
<dl>
${e.map(([e, n]) => t`<dt>${e === " " ? i.lbl("space") : e}</dt>
<dd>${i.lbl(n)}</dd>`)}
</dl>
<span class="mod"
>${i.lbl(/Mac/i.test(navigator.platform ?? "") ? "cmd" : "ctrl")}</span
>
</div>` : n;
}
function i(e) {
	let i = e;
	return t`${i.menu === "chapters" ? t`<ul class="menu" part="chapter-list" role="menu">
${e.chapters.map((n, r) => t`<li role="none">
<button
type="button"
role="menuitem"
?aria-current=${r === i.chapterIndex}
@click=${() => (e.goToChapter(r), i.menu = "")}
>
${n.title}
</button>
</li>`)}
</ul>` : n}
${r(e, i)}
${e.devInspector ? t`<ul class="inspector" part="inspector">
${i.inspect().map((e) => t`<li>${e}</li>`)}
</ul>` : n}`;
}
export { i as render };
