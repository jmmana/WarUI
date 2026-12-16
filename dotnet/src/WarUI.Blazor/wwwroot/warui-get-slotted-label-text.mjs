// packages/components/dist/functions/dom/get-slotted-label-text.js
function e(e) {
	let t = "";
	for (let n of e.childNodes) n instanceof Element && n.slot || (t += n.textContent ?? "");
	return t.trim();
}
export { e as t };
