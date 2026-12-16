// packages/components/dist/components/checkbox/features/persistence.js
var e = /* @__PURE__ */ new WeakSet(), t = (e) => e === "false" || e === "0" ? !1 : !!e;
function n(n) {
	let r = n;
	if (!r.storageKey || typeof localStorage > "u") return;
	let i = `war-checkbox:${r.storageKey}`;
	if (!e.has(r)) {
		e.add(r);
		try {
			let e = localStorage.getItem(i), n = e ? JSON.parse(e) : void 0;
			if (typeof n == "object" && n && "checked" in n) {
				let e = t(n.checked), i = "indeterminate" in n && t(n.indeterminate);
				if (e !== r.currentChecked || i !== r.currentIndeterminate) {
					r.currentChecked = e, r.currentIndeterminate = i, r.requestUpdate();
					return;
				}
			}
		} catch {}
	}
	try {
		localStorage.setItem(i, JSON.stringify({
			checked: r.currentChecked,
			indeterminate: r.currentIndeterminate
		}));
	} catch {}
}
export { n as sync };
