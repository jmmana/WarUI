// packages/components/dist/components/modal/modal-i18n.js
var e = {
	close: "Close",
	ok: "OK",
	confirm: "Confirm",
	cancel: "Cancel",
	back: "Back",
	next: "Next",
	finish: "Finish",
	skip: "Skip",
	previous: "Previous",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out",
	loading: "Loading…",
	retry: "Retry",
	failed: "Something went wrong.",
	empty: "Nothing to show.",
	invalid: "The data is not valid.",
	errors: {
		one: "{count} field needs attention",
		other: "{count} fields need attention"
	},
	remaining: {
		one: "Closes in {count} second",
		other: "Closes in {count} seconds"
	},
	extend: "More time",
	dontShow: "Do not show this again",
	typeToConfirm: "Type {text} to confirm",
	minimize: "Minimise",
	maximize: "Maximise",
	restore: "Restore",
	move: "Move with arrow keys",
	resize: "Resize with arrow keys",
	step: "Step {step} of {total}",
	opened: "{name} opened",
	closed: "{name} closed",
	keys: "Escape closes. Tab and Shift+Tab move between controls.",
	attention: "This dialog needs your answer.",
	discard: "Discard unsaved changes?",
	keep: "Keep editing",
	discardConfirm: "Discard"
}, t = /* @__PURE__ */ new Map([["en", e], ["es", {
	close: "Cerrar",
	ok: "Aceptar",
	confirm: "Confirmar",
	cancel: "Cancelar",
	back: "Atrás",
	next: "Siguiente",
	finish: "Finalizar",
	skip: "Omitir",
	previous: "Anterior",
	loading: "Cargando…",
	retry: "Reintentar",
	failed: "Algo salió mal.",
	empty: "No hay nada que mostrar.",
	errors: {
		one: "{count} campo requiere atención",
		other: "{count} campos requieren atención"
	},
	remaining: {
		one: "Se cierra en {count} segundo",
		other: "Se cierra en {count} segundos"
	},
	extend: "Más tiempo",
	dontShow: "No volver a mostrar",
	typeToConfirm: "Escriba {text} para confirmar",
	step: "Paso {step} de {total}",
	opened: "{name} abierto",
	closed: "{name} cerrado",
	discard: "¿Descartar los cambios sin guardar?",
	keep: "Seguir editando",
	discardConfirm: "Descartar"
}]]);
function n(e, n) {
	t.set(e, {
		...t.get(e),
		...n
	});
}
function r(e) {
	try {
		return Intl.NumberFormat.supportedLocalesOf(e || "en")[0] ?? "en";
	} catch {
		return "en";
	}
}
function i(e) {
	let t = {
		a: "á",
		e: "é",
		i: "í",
		o: "ó",
		u: "ú"
	};
	return `[${e.replace(/\{[^}]+\}|[aeiou]/g, (e) => t[e] ?? e)}${"~".repeat(Math.ceil(e.length * .4))}]`;
}
function a(n, a = {}, o = {}) {
	let s = r(o.locale ?? "en"), c = o.messages?.[n] ?? t.get(s)?.[n] ?? t.get(s.split("-")[0] ?? "")?.[n] ?? e[n] ?? n, l = typeof c == "string" ? c : c[new Intl.PluralRules(s).select(Number(a.count))] ?? c.other ?? n;
	return o.pseudo && (l = i(l)), l.replace(/\{(\w+)\}/g, (e, t) => {
		let n = a[t];
		return n === void 0 ? e : typeof n == "number" ? new Intl.NumberFormat(s, { numberingSystem: o.numberingSystem || void 0 }).format(n) : n;
	});
}
function o(e, t, n = "en") {
	let i = r(n), a = n.startsWith(i) ? n : i, { type: o, ...s } = t;
	return o === "date" ? new Intl.DateTimeFormat(a, s).format(e) : new Intl.NumberFormat(a, s).format(Number(e));
}
function s(e, t = "en") {
	return [...e].sort(new Intl.Collator(r(t), { numeric: !0 }).compare);
}
function c(e) {
	return e.replace(/[٠-٩۰-۹०-९]/g, (e) => {
		let t = e.charCodeAt(0);
		return String(t - (t >= 2406 ? 2406 : t >= 1776 ? 1776 : 1632));
	});
}
export { a, s as i, r as n, n as o, c as r, o as t };
