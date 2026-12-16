import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/document-viewer/features/file-drop.js
function n(n, r) {
	return r === "open" ? n.showOpenButton ? e`<button
      type="button"
      data-action="open"
      @click=${() => n.openFilePicker()}
    >
      Open
    </button>` : t : n.dragging ? e`<div class="drop" part="drop">
    ${n.dropOverlayTemplate ? n.dropOverlayTemplate() : "Drop a file to open it"}
  </div>` : t;
}
export { n as render };
