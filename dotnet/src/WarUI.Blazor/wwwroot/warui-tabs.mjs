import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/window/features/tabs.js
var r = (e) => e, i = e`
  .tabs {
    display: flex;
    gap: 2px;
    padding: 2px 8px 0;
    overflow: auto;
  }
  .tabs button {
    flex: none;
    padding-inline: 8px;
    white-space: nowrap;
  }
  .tabs button[aria-selected='true'] {
    border-block-end: 2px solid var(--war-color-focus-ring);
    font-weight: 600;
  }
`;
function a(e) {
	let i = r(e), a = i.groupMembers();
	return a.length < 2 ? n : t`<div
    class="tabs"
    role="tablist"
    aria-label=${i.text("windowTabs")}
  >
    ${a.map((n) => t`<button
          type="button"
          role="tab"
          aria-selected=${n === e ? "true" : "false"}
          @click=${() => n.select()}
          @dblclick=${() => n.detach()}
        >
          ${n.heading || n.id}
        </button>`)}
    ${i.button("detach", i.text("windowDetach"), "↗", () => e.detach())}
  </div>`;
}
export { a as render, i as styles };
