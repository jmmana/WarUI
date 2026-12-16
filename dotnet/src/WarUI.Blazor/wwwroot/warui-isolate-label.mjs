import { t as e } from "./warui-attributes.mjs";
// packages/components/dist/components/button/features/isolate-label.js
function t(t) {
	return { updated() {
		let n = t.renderRoot?.querySelector("[part=label]");
		e(n, "dir", t.isolateLabel ? "auto" : void 0), e(n, "data-isolate", t.isolateLabel);
	} };
}
export { t as createController };
