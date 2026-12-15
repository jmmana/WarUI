import "./warui-tree-print.mjs";
// packages/components/dist/components/tree-grid/features/print.js
async function e(e, n) {
	let r = e.opts(n), i = e.buildHtml(r), a = {
		...i,
		printed: !1,
		cancelled: !1
	};
	if (!e.fire("before-print", {
		rowCount: i.rowCount,
		options: r
	}, !0) || i.rowCount >= 1e4 && (e.fire("print-warning", { rowCount: i.rowCount }), !await (r.confirmLarge ?? ((e) => typeof window.confirm != "function" || window.confirm(`Printing ${e} rows can be slow. Continue?`)))(i.rowCount))) return {
		...a,
		cancelled: !0
	};
	if (r.preview) return a;
	e.printing = !0;
	try {
		r.printer ? await r.printer(i.html) : await t(i.html);
	} finally {
		e.printing = !1, e.fire("after-print", { rowCount: i.rowCount });
	}
	return {
		...a,
		printed: !0
	};
}
function t(e) {
	return new Promise((t) => {
		let n = document.createElement("iframe");
		n.setAttribute("aria-hidden", "true"), n.title = "print", Object.assign(n.style, {
			position: "fixed",
			insetInlineEnd: "0",
			insetBlockEnd: "0",
			inlineSize: "0",
			blockSize: "0",
			border: "0"
		});
		let r = () => {
			n.remove(), t();
		};
		n.onload = () => {
			try {
				n.contentWindow?.focus(), n.contentWindow?.addEventListener("afterprint", r, { once: !0 }), n.contentWindow?.print();
			} finally {
				setTimeout(r, 1e3);
			}
		}, n.srcdoc = e, document.body.append(n);
	});
}
export { e as print };
