import "./warui-lit.mjs";
import { p1 as e } from "./warui-dist.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/audio-player/features/panels.js
function r(r) {
	let i = r;
	return t`${i.menu === "chapters" ? t`<ul class="menu" part="chapter-list" role="menu">
          ${r.chapters.map((e, n) => t`<li role="none">
                <button
                  type="button"
                  role="menuitem"
                  ?aria-current=${n === i.chapterIndex}
                  @click=${() => (r.goToChapter(n), i.menu = "")}
                >
                  ${e.title}
                </button>
              </li>`)}
        </ul>` : n}
  ${r.showShortcutsHelp ? t`<div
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
        </div>` : n}
  ${r.devInspector ? t`<ul class="inspector" part="inspector">
          ${i.inspect().map((e) => t`<li>${e}</li>`)}
        </ul>` : n}`;
}
export { r as render };
