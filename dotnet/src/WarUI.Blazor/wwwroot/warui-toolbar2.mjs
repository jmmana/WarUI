import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-if-defined.mjs";
import { a as n, t as r } from "./warui-lit-html.mjs";
import { Eb as i } from "./warui-dist.mjs";
// packages/components/dist/components/multi-select/features/toolbar.js
var a = e`
  [part='toolbar'] {
    display: flex;
    gap: var(--war-space-xs);
    inline-size: 100%;
    align-items: center;
  }
  [part='toolbar-command'] {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
  }
`;
function o(e) {
	let a = e.model;
	if (!e.toolbar || a.size === 0) return r;
	let o = i(e.commands, a.values);
	return n`<div
    part="toolbar"
    role="toolbar"
    aria-label="Selection actions"
  >
    <span part="toolbar-count">${e.selectionSummary}</span>
    ${o.filter((e) => e.visible).map((r) => n`<button
            part="toolbar-command"
            type="button"
            ?disabled=${!r.enabled}
            title=${t(r.reason || void 0)}
            @click=${() => void e.runCommand(r.id)}
          >
            ${r.label}
          </button>`)}
  </div>`;
}
export { o as render, a as styles };
