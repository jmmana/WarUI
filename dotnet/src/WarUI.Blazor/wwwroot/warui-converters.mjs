// packages/components/dist/base/converters.js
var e = {
	fromAttribute: (e) => e === null || e.trim().toLowerCase() !== "false",
	toAttribute: (e) => e ? null : "false"
};
export { e as t };
