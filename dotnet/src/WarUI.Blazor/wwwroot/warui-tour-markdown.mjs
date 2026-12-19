// packages/components/dist/components/tour/tour-markdown.js
function e(e, t, n = String) {
	return e.replace(/\{(\w+)(?:\|([^}]*))?\}/g, (e, r, i) => {
		let a = t[r];
		return a === void 0 || a === "" ? i ?? e : typeof a == "string" ? a : n(a);
	});
}
function t(e) {
	return /^(https?:|mailto:|#|\/|\.)/i.test(e.trim()) ? e.trim() : "";
}
function n(e) {
	return e.split("\n").filter((e) => e.trim()).map((e) => {
		let n = /^\s*[-*]\s+/.test(e), r = n ? e.replace(/^\s*[-*]\s+/, "") : e, i = [], a = /\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g, o = 0;
		for (let e of r.matchAll(a)) {
			if (e.index > o && i.push({
				kind: "text",
				text: r.slice(o, e.index)
			}), e[1]) i.push({
				kind: "bold",
				text: e[1]
			});
			else if (e[2]) i.push({
				kind: "italic",
				text: e[2]
			});
			else if (e[3]) i.push({
				kind: "code",
				text: e[3]
			});
			else {
				let n = t(e[5]);
				i.push(n ? {
					kind: "link",
					text: e[4],
					href: n
				} : {
					kind: "text",
					text: e[4]
				});
			}
			o = e.index + e[0].length;
		}
		return o < r.length && i.push({
			kind: "text",
			text: r.slice(o)
		}), {
			list: n,
			tokens: i
		};
	});
}
function r(e, t) {
	let n = t ? {
		Mod: "⌘",
		Alt: "⌥",
		Shift: "⇧",
		Enter: "↩"
	} : { Mod: "Ctrl" };
	return e.map((e) => n[e] ?? e);
}
export { t as i, r as n, n as r, e as t };
