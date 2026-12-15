import { t as e } from "./warui-toast-store.mjs";
// packages/components/dist/components/toast/features/queue.js
var t = /* @__PURE__ */ new WeakMap();
function n(e) {
	let n = t.get(e);
	t.delete(e), n?.dismiss({ reason: "unmount" });
}
function r(n, r) {
	if (!n.open) {
		t.get(n)?.dismiss({ reason: "api" });
		return;
	}
	let i = {
		message: n.message,
		description: n.description,
		type: n.type,
		duration: n.duration
	}, a = t.get(n);
	if (a?.isActive()) {
		r.size && a.update(i);
		return;
	}
	let o = e({ id: n.toasterId }).show(n.message, {
		...i,
		id: n.toastId
	});
	t.set(n, o), o.closed.then(({ reason: e }) => {
		t.get(n) === o && (t.delete(n), n.open = !1, n.emit("open-change", {
			open: !1,
			reason: e
		}));
	});
}
export { n as release, r as sync };
