// packages/components/dist/components/data-view/errors.js
var e = (e) => {
	let t = e && typeof e == "object" ? e : {}, n = typeof t.status == "number" ? t.status : void 0;
	return {
		message: typeof t.message == "string" ? t.message : String(e),
		...n === void 0 ? {} : { status: n },
		...typeof t.code == "string" ? { code: t.code } : {},
		cause: e,
		retryable: n === void 0 || n === 408 || n === 429 || n >= 500
	};
};
export { e as t };
