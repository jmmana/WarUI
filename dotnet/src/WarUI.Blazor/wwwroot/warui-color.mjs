// ../gemini-lote3/packages/themes/dist/tokens/color.js
function e(e) {
	let t = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim())?.[1];
	if (!t) return;
	let n = t.length === 3 ? [...t].map((e) => e + e).join("") : t;
	return [
		0,
		2,
		4
	].map((e) => Number.parseInt(n.slice(e, e + 2), 16));
}
function t([e, t, n]) {
	return `#${[
		e,
		t,
		n
	].map((e) => Math.round(Math.min(255, Math.max(0, e))).toString(16).padStart(2, "0")).join("")}`;
}
function n([e, t, n]) {
	let [r = 0, i = 0, a = 0] = [
		e,
		t,
		n
	].map((e) => {
		let t = e / 255;
		return t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * r + .7152 * i + .0722 * a;
}
function r(t, r) {
	let i = e(t), a = e(r);
	if (!i || !a) return;
	let [o = 0, s = 0] = [n(i), n(a)].sort((e, t) => t - e);
	return (o + .05) / (s + .05);
}
function i(n, r, i) {
	let a = e(n), o = e(r);
	if (!a || !o) throw TypeError(`Invalid colour: ${n} / ${r}`);
	let s = Math.min(1, Math.max(0, i));
	return t([
		0,
		1,
		2
	].map((e) => (a[e] ?? 0) * (1 - s) + (o[e] ?? 0) * s));
}
function a(e) {
	return (r(e, "#ffffff") ?? 0) >= (r(e, "#000000") ?? 0) ? "#ffffff" : "#000000";
}
export { a as i, i as n, e as r, r as t };
