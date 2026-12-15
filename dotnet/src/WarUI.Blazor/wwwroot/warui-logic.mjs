// packages/components/dist/components/radio-group/logic.js
var e = {
	other: "Other",
	otherInput: "Other, please specify",
	none: "None",
	required: "Select an option.",
	otherRequired: "Describe your other choice.",
	conflict: "This choice is already used by the linked group.",
	confirm: "Change the selection?",
	accept: "Change",
	cancel: "Keep",
	yes: "Yes",
	no: "No",
	unknown: "Not sure",
	search: "Search options",
	noMatch: "No matching options",
	empty: "No options",
	loading: "Loading options",
	failed: "Options could not be loaded.",
	retry: "Retry",
	saving: "Saving",
	selected: "Selected: {label}",
	cleared: "Selection cleared",
	reset: "Selection reset",
	best: "Best value",
	left: "{count, plural, =0 {Sold out} one {# left} other {# left}}",
	position: "{index} of {count}"
}, t = {};
function n(e) {
	t = { ...e };
}
function r(n, r = {}, o = {}, s) {
	return (o[n] ?? t[n] ?? e[n] ?? n).replace(/\{(\w+), plural, ((?:[=\w]+ \{[^{}]*\}\s*)+)\}/g, (e, t, n) => {
		let o = Number(r[t] ?? 0), c = new Map([...n.matchAll(/([=\w]+) \{([^{}]*)\}/g)].map((e) => [e[1], e[2]])), l = new Intl.PluralRules(i(s)).select(o);
		return (c.get(`=${o}`) ?? c.get(l) ?? c.get("other") ?? "").replaceAll("#", a(o, s));
	}).replace(/\{(\w+)\}/g, (e, t) => String(r[t] ?? e));
}
function i(e) {
	if (e) try {
		return Intl.getCanonicalLocales(e)[0];
	} catch {
		return;
	}
}
function a(e, t, n = {}) {
	try {
		return new Intl.NumberFormat(i(t), n).format(e);
	} catch {
		return String(e);
	}
}
function o(e, t, n = {}) {
	let r = new Date(e);
	return Number.isNaN(r.getTime()) ? e : new Intl.DateTimeFormat(i(t), n).format(r);
}
function s(e) {
	return e.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}
function c(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = 0;
		for (; /\p{Nd}/u.test(String.fromCodePoint(t - 1));) --t, n += 1;
		return String(n % 10);
	});
}
function l(e) {
	return `[${[...e].map((e) => "áéíóúÁÉÍÓÚçñšý"["aeiouAEIOUcnsy".indexOf(e)] ?? e).join("")}${"~".repeat(Math.ceil(e.length / 3))}]`;
}
function u(e, t, n, r) {
	if (r) return [...e].sort(r);
	if (t === "none") return e;
	let a = new Intl.Collator(i(n), { numeric: !0 });
	return [...e].sort((e, n) => t === "price" ? (e.price ?? 0) - (n.price ?? 0) : t === "value" ? a.compare(e.value, n.value) : a.compare(e.label ?? e.value, n.label ?? n.value));
}
var d = /* @__PURE__ */ new Set([
	"B",
	"I",
	"EM",
	"STRONG",
	"CODE",
	"BR",
	"A"
]);
function f(e, t) {
	let n = t.implementation.createHTMLDocument("");
	n.body.innerHTML = e;
	let r = (e) => {
		if (e.nodeType !== 1) return t.createTextNode(e.textContent ?? "");
		let n = e;
		if (/^(SCRIPT|STYLE)$/.test(n.tagName)) return t.createTextNode("");
		let i = d.has(n.tagName) ? t.createElement(n.tagName) : t.createDocumentFragment(), a = n.getAttribute("href") ?? "";
		n.tagName === "A" && /^https?:/i.test(a) && (i.href = a, i.rel = "noopener noreferrer");
		for (let e of n.childNodes) i.appendChild(r(e));
		return i;
	};
	return [...n.body.childNodes].map(r);
}
var p = (e) => e.replace(/[&<>"]/g, (e) => `&#${e.charCodeAt(0)};`);
function m(e) {
	let { options: t, name: n = "choice", value: r = "", label: i = "" } = e, a = t.map((e) => `<label><input type="radio" name="${p(n)}" value="${p(e.value)}"${e.value === r ? " checked" : ""}${e.disabled ? " disabled" : ""}>${p(e.label ?? e.value)}</label>`).join("");
	return `<war-radio-group name="${p(n)}" value="${p(r)}" label="${p(i)}">${a}</war-radio-group>`;
}
function h(e, t = e) {
	let n = /* @__PURE__ */ new Map();
	return {
		fromModel(r) {
			return n.clear(), r.map((r) => (n.set(e(r), r), {
				value: e(r),
				label: t(r)
			}));
		},
		toModel: (e) => n.get(e)
	};
}
var g = {
	strings: () => h((e) => e),
	entries: () => h((e) => e[0], (e) => e[1])
}, _ = "__other__";
export { a, g as c, i as d, f, r as i, _ as l, u as m, s as n, c as o, n as p, o as r, l as s, h as t, m as u };
