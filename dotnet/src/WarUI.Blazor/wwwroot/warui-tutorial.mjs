import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/empty-state/tutorial.js
function t(t, n) {
	return e`<video
    src=${t}
    controls
    preload="none"
    aria-label=${n}
  ></video>`;
}
export { t as renderTutorial };
