import { r as e } from "./warui-button-host.mjs";
// packages/components/dist/functions/dom/get-button-runtime.js
function t(t) {
	let n = e.get(t);
	return n || e.set(t, n = {}), n;
}
export { t };
