import { n as e, r as t } from "./warui-copy-theme-nonce.mjs";
// packages/components/dist/components/copy-button/features/toast.js
var n = 5, r = "\n.war-copy-toast-stack {\n  position: fixed;\n  z-index: 2147483000;\n  display: flex;\n  flex-direction: column;\n  gap: var(--war-space-sm, 0.5rem);\n  pointer-events: none;\n  max-inline-size: min(24rem, 90vw);\n}\n.war-copy-toast-stack[data-toast-block='top'] { inset-block-start: 1rem; }\n.war-copy-toast-stack[data-toast-block='bottom'] { inset-block-end: 1rem; }\n.war-copy-toast-stack[data-toast-side='start'] { inset-inline-start: 1rem; }\n.war-copy-toast-stack[data-toast-side='end'] { inset-inline-end: 1rem; }\n.war-copy-toast-stack[data-toast-side='center'] {\n  inset-inline-start: 50%;\n  transform: translateX(-50%);\n}\n.war-copy-toast {\n  padding: 0.5rem 0.75rem;\n  border-radius: var(--war-copy-toast-radius, var(--war-radius-md, 0.375rem));\n  background: var(--war-copy-toast-background, var(--war-color-on-surface));\n  color: var(--war-copy-toast-foreground, var(--war-color-surface));\n  font: var(--war-font-size-sm, 0.875rem) var(--war-font-family, system-ui, sans-serif);\n  overflow-wrap: anywhere;\n}\n";
function i(t, n, i) {
	e(t, "war-copy-toast-styles", r, i);
	let a = `war-copy-toasts-${n}`, o = t.getElementById(a);
	if (o) return o;
	let [s, c = "center"] = n.split("-"), l = t.createElement("div");
	return l.id = a, l.className = "war-copy-toast-stack", l.dataset.toastBlock = s, l.dataset.toastSide = c, l.setAttribute("aria-hidden", "true"), t.body.append(l), l;
}
function a(e, r, a, o, s = {}) {
	if (!e.body || !r) return () => void 0;
	let c = i(e, a, s.nonce), l = e.createElement("div");
	l.className = "war-copy-toast", l.dataset.warCopyToast = "", l.textContent = r;
	let u = s.owner ? t(s.owner, l, s.nonce) : void 0;
	for (c.append(l); c.childElementCount > n;) c.firstElementChild?.remove();
	let d = () => {
		clearTimeout(f), u?.(), l.remove(), c.childElementCount || c.remove();
	}, f = setTimeout(d, o > 0 ? o : 2e3);
	return d;
}
export { a as showToast };
