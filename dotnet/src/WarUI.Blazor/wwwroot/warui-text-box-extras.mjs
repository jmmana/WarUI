// packages/components/dist/components/text-box/text-box-extras.js
function e(e, t, n) {
	return e.filter(({ when: e }) => !e || e === "always" || e === "filled" && t || e === "empty" && !t || e === "focused" && n).sort((e, t) => (e.order ?? 0) - (t.order ?? 0));
}
function t(e) {
	return e.replace(/\p{Nd}/gu, (e) => {
		let t = e.codePointAt(0), n = t;
		for (; /\p{Nd}/u.test(String.fromCodePoint(n - 1));) n--;
		return String((t - n) % 10);
	});
}
function n(e, t) {
	let n = e.replace(/\r\n?/g, "\n").replace(/[^\P{C}\t\n‍]/gu, "");
	return t ? n : n.replace(/\s*[\n\t]\s*/g, " ").trim();
}
function r(e) {
	let t = new Intl.DateTimeFormat(e, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		calendar: "gregory",
		numberingSystem: "latn"
	}).formatToParts(new Date(2e3, 10, 22)), n = [], r = "";
	for (let e of t) e.type === "literal" ? r += e.value.replace(/‏/g, "") : (n.push(e.type), r += e.type === "year" ? "9999" : "99");
	return {
		mask: r,
		order: n
	};
}
function i(e, t) {
	let n = e.match(/\d+/g) ?? [], { order: i } = r(t), a = (e) => n[i.indexOf(e)] ?? "", [o, s, c] = [
		a("year"),
		a("month"),
		a("day")
	];
	if (o.length !== 4 || !s || !c) return "";
	let l = new Date(Date.UTC(Number(o), Number(s) - 1, Number(c))), u = `${o}-${s.padStart(2, "0")}-${c.padStart(2, "0")}`;
	return l.toISOString().startsWith(u) ? u : "";
}
var a = {
	AT: 20,
	BE: 16,
	BR: 29,
	CH: 21,
	DE: 22,
	DK: 18,
	ES: 24,
	FI: 18,
	FR: 27,
	GB: 22,
	IE: 22,
	IT: 27,
	NL: 18,
	NO: 15,
	PL: 28,
	PT: 25,
	SE: 24
};
function o(e) {
	let t = e.toUpperCase().replace(/[^A-Z0-9]/g, ""), n = a[t.slice(0, 2)] ?? 34;
	return (t.slice(0, n).match(/.{1,4}/g) ?? []).join(" ");
}
function s(e) {
	let t = e.replace(/\s/g, "").toUpperCase(), n = a[t.slice(0, 2)];
	if (n ? t.length !== n : t.length < 15) return !1;
	let r = 0;
	for (let e of t.slice(4) + t.slice(0, 4)) for (let t of String(parseInt(e, 36))) r = (r * 10 + Number(t)) % 97;
	return r === 1;
}
function c(e) {
	let t = new Intl.NumberFormat(e, { useGrouping: !0 }).formatToParts(11111.5);
	return {
		group: t.find((e) => e.type === "group")?.value ?? "",
		decimal: t.find((e) => e.type === "decimal")?.value ?? "."
	};
}
function l(e, n) {
	let { decimal: r } = c(n), i = !1;
	return Array.from(t(e)).filter((e, t) => /\d/.test(e) ? !0 : e === "-" ? t === 0 : e !== r || i ? !1 : i = !0).join("");
}
function u(e, t) {
	let { group: n, decimal: r } = c(t);
	return l(n ? e.split(n).join("") : e, t).replace(r, ".");
}
function d(e, t) {
	let n = Number(e);
	return e && Number.isFinite(n) ? new Intl.NumberFormat(t, {
		maximumFractionDigits: 20,
		useGrouping: !0
	}).format(n) : e;
}
function f(e, t) {
	let n = (e.match(/[\p{L}\p{Nd}]/gu) ?? []).length, r = (e) => (e.match(/[9a*]/g) ?? []).length;
	return t.find((e) => r(e) >= n) ?? t.at(-1) ?? "";
}
function p(e) {
	let t = e.shadowRoot, n = t?.querySelector("input, textarea");
	if (!t || !n) return ["the field is not rendered."];
	let r = [];
	n.getAttribute("aria-label") || t.querySelector("label")?.textContent?.trim() || r.push(n.getAttribute("placeholder") ? "only a placeholder names the field." : "the field has no accessible name.");
	for (let e of t.querySelectorAll("button")) e.getAttribute("aria-label") || r.push("an action button has no accessible name.");
	for (let e of (n.getAttribute("aria-describedby") ?? "").split(" ")) e && !t.getElementById(e) && r.push(`aria-describedby points to a missing "${e}".`);
	return r;
}
export { o as a, u as c, e as d, t as f, l as i, f as l, n, d as o, r, i as s, p as t, s as u };
