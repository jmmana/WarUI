// packages/components/dist/components/anchor/anchor-constants.js
var e = {
	fromAttribute: (e) => e !== "false",
	toAttribute: (e) => e ? null : "false"
}, t = {
	linear: (e) => e,
	"ease-out": (e) => 1 - (1 - e) ** 3,
	"ease-in-out": (e) => e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2
};
export { e as n, t };
