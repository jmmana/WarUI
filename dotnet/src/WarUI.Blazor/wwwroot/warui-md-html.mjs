// packages/components/dist/components/markdown-editor/md-html.js
var e = /* @__PURE__ */ new Set([
	"p",
	"div",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"ul",
	"ol",
	"li",
	"blockquote",
	"pre",
	"hr",
	"table",
	"section",
	"article",
	"header",
	"footer",
	"dl",
	"details",
	"figure"
]);
function t(e, t = !1) {
	let n = e.replace(/\\/g, "\\\\").replace(/([*_`[\]<])/g, "\\$1");
	return t && (n = n.replace(/^(\s*)([#>]|[-+](?=\s)|\d+(?=[.)]\s))/, "$1\\$2")), n;
}
function n(e, t = "```") {
	let n = t[0], r = 2;
	for (let t of e.matchAll(RegExp(`${n === "`" ? "`" : "~"}{3,}`, "g"))) r = Math.max(r, t[0].length);
	return n.repeat(Math.max(3, r + 1));
}
function r(e) {
	let t = 0;
	for (let n of e.matchAll(/`+/g)) t = Math.max(t, n[0].length);
	let n = "`".repeat(t + 1), r = /^`|`$/.test(e) || /^ .* $/.test(e) ? " " : "";
	return `${n}${r}${e}${r}${n}`;
}
function i(e, t = {}) {
	return a(e, t, 0).replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "");
}
function a(t, n, r) {
	let i = [], a = "", s = () => {
		let e = a.replace(/^[ \t]+|[ \t]+$/gm, (e) => e.includes("\n") ? e : "").trim();
		e && i.push(e), a = "";
	};
	for (let c of t.childNodes) if (c.nodeType === 1 && e.has(c.tagName.toLowerCase())) {
		s();
		let e = o(c, n, r);
		e !== "" && i.push(e);
	} else a += d(c, n);
	return s(), i.join("\n\n");
}
function o(e, t, r) {
	let i = e.tagName.toLowerCase(), o = t.rules?.[i]?.(e, "");
	if (o !== void 0) return o;
	switch (i) {
		case "h1":
		case "h2":
		case "h3":
		case "h4":
		case "h5":
		case "h6": return `${"#".repeat(Number(i[1]))} ${l(e, t).replace(/\s+/g, " ").trim()}`;
		case "p": return l(e, t).trim();
		case "hr": return "---";
		case "blockquote": return a(e, t, r).split("\n").map((e) => e ? `> ${e}` : ">").join("\n");
		case "pre": {
			let r = e.querySelector("code"), i = (r ?? e).textContent.replace(/\n$/, ""), a = /(?:^|\s)language-([\w+-]+)/.exec(r?.getAttribute("class") ?? "")?.[1] ?? "", o = n(i, t.fence);
			return `${o}${a}\n${i}\n${o}`;
		}
		case "ul":
		case "ol": return s(e, t, r);
		case "table": return c(e, t);
		default: return a(e, t, r);
	}
}
function s(e, t, n) {
	let r = e.tagName.toLowerCase() === "ol", i = Number(e.getAttribute("start") ?? 1), o = [];
	for (let s of e.children) {
		if (s.tagName.toLowerCase() !== "li") continue;
		let e = r ? `${i++}.` : t.bullet ?? "-", c = s.querySelector(":scope > input[type=\"checkbox\"]"), l = c ? c.hasAttribute("checked") || c.checked ? "[x] " : "[ ] " : "", u = s.cloneNode(!0);
		u.querySelector(":scope > input[type=\"checkbox\"]")?.remove();
		let d = a(u, t, n + 1) || "", f = " ".repeat(e.length + 1), p = d.split("\n").map((e, t) => t === 0 ? e : e && f + e).join("\n");
		o.push(`${e} ${l}${p}`);
	}
	return o.join("\n");
}
function c(e, t) {
	let n = [...e.querySelectorAll("tr")];
	if (!n.length) return "";
	let r = (e) => [...e.children].map((e) => l(e, t).replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|").trim()), i = r(n[0]), a = [...n[0].children].map((e) => {
		let t = (e.getAttribute("align") ?? /align-(left|center|right)/.exec(e.className)?.[1] ?? "").toLowerCase();
		return t === "center" ? ":---:" : t === "right" ? "---:" : t === "left" ? ":---" : "---";
	}), o = n.slice(1).map((e) => r(e)), s = (e) => `| ${i.map((t, n) => e[n] ?? "").join(" | ")} |`;
	return [
		s(i),
		`| ${a.join(" | ")} |`,
		...o.map(s)
	].join("\n");
}
function l(e, t) {
	let n = "";
	for (let r of e.childNodes) n += d(r, t);
	return n;
}
function u(e, t) {
	let n = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
	return n[2] ? `${n[1]}${e}${n[2]}${e}${n[3]}` : t;
}
function d(e, n) {
	if (e.nodeType === 3) return t((e.textContent ?? "").replace(/\s+/g, " "));
	if (e.nodeType !== 1) return "";
	let i = e, a = i.tagName.toLowerCase(), o = () => l(i, n), s = n.rules?.[a]?.(i, o());
	if (s !== void 0) return s;
	switch (a) {
		case "strong":
		case "b": return u(n.strong ?? "**", o());
		case "em":
		case "i": return u(n.emphasis ?? "*", o());
		case "del":
		case "s":
		case "strike": return u("~~", o());
		case "code": return r(i.textContent ?? "");
		case "br": return "  \n";
		case "a": {
			let e = i.getAttribute("href") ?? "", t = i.getAttribute("title"), n = o();
			return e ? `[${n}](${e.replace(/[()\s]/g, (e) => encodeURIComponent(e))}${t ? ` "${t.replace(/"/g, "\\\"")}"` : ""})` : n;
		}
		case "img": {
			let e = i.getAttribute("src") ?? "", t = i.getAttribute("title");
			return `![${(i.getAttribute("alt") ?? "").replace(/[[\]]/g, "")}](${e}${t ? ` "${t.replace(/"/g, "\\\"")}"` : ""})`;
		}
		case "script":
		case "style": return "";
		default: return o();
	}
}
export { i as htmlToMarkdown };
