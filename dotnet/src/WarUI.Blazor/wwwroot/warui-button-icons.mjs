// packages/components/dist/functions/icon/set-button-icons.js
function e(e) {
	for (let [t, n] of Object.entries(e)) a.set(t, n);
}
// packages/components/dist/functions/icon/get-button-icon-count.js
function t() {
	return a.size;
}
// packages/components/dist/components/button/button-icons.js
var n = e, r = t, i = {
	primary: "M12 5v14M5 12h14",
	secondary: "M4 7h16M4 12h16M4 17h10",
	neutral: "M5 12h14",
	success: "m6 12 4 4 8-8",
	warning: "M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01",
	danger: "m9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
	info: "M12 10v6m0-8h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"
}, a = new Map([
	...Object.entries(i),
	["plus", "M12 5v14M5 12h14"],
	["add", "M12 5v14M5 12h14"],
	["check", "m6 12 4 4 8-8"],
	["error", "m9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z"],
	["close", "m6 6 12 12M18 6 6 18"],
	["arrow-right", "M5 12h14m-6-6 6 6-6 6"],
	["arrow-left", "M19 12H5m6-6-6 6 6 6"],
	["chevron-right", "m9 6 6 6-6 6"],
	["chevron-left", "m15 6-6 6 6 6"]
]), o = /* @__PURE__ */ new Set([
	"arrow-right",
	"arrow-left",
	"chevron-right",
	"chevron-left"
]);
export { n as a, r as i, o as n, a as r, i as t };
