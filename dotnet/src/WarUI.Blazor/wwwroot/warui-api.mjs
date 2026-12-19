import { a as e, f as t, h as n, i as r, l as i, r as a } from "./warui-text-area-collaboration-helpers.mjs";
import { a as o, f as s, n as c, w as l } from "./warui-text-area-a11y-changes.mjs";
import { i as u, v as d, y as f } from "./warui-text-area-editing-helpers.mjs";
import { n as p, r as m, t as h } from "./warui-text-area-field-normalize.mjs";
// packages/components/dist/components/text-area/text-area-api-remote-change.js
function g(e, t) {
	let n = e.now();
	n - e.lastRemoteAnnounceAt > 1200 && (e.lastRemoteAnnounceAt = n, e.announce(t.author ? e.t("textAreaRemoteEditedBy", { author: t.author }) : e.t("textAreaRemoteUpdated")));
}
function _(e, t) {
	if (!t || typeof t != "object") return !1;
	let r = e.value, a = e.textareaElement, o = a ? a.selectionStart : e.selectionStart ?? r.length, s = a ? a.selectionEnd : e.selectionEnd ?? o, c = i(r, o, s, t);
	return e.pendingInternalValue = c.value, e.value = c.value, e.committedValue = c.value, e.selectionStart = c.selectionStart, e.selectionEnd = c.selectionEnd, e.savedSelection = {
		start: c.selectionStart,
		end: c.selectionEnd
	}, e.mentionTokens = f(e.mentionTokens, c.value), e.annotations = n(e.annotations, r, c.value), a && (a.value = c.value, e.applySelectionToElement(c.selectionStart, c.selectionEnd)), e.syncFormValue(), e.syncHostFlags(), e.resolveEffectiveBoxConfig().autoGrow && e.syncAutoGrow(), e.emitMentionsIfChanged(), g(e, t), e.emit("text-area-remote-change", {
		change: t,
		value: c.value,
		previousValue: r,
		selectionStart: c.selectionStart,
		selectionEnd: c.selectionEnd
	}), !0;
}
// packages/components/dist/components/text-area/features/api.js
function v(e) {
	let t = (t) => {
		let n = Number(e.getAttribute(t));
		return Number.isInteger(n) && n > 0 ? n : void 0;
	}, n = e.getLineItems(), r = n.find((e) => e.active), i = d(e.triggers, e.mentions.length > 0).length > 0;
	return {
		name: e.accessibleName,
		value: e.value,
		role: i ? "combobox" : "textbox",
		position: t("aria-posinset") ?? r?.position,
		size: t("aria-setsize") ?? n.length,
		activeLine: r?.lineNumber ?? 1,
		lineCount: n.length,
		disabled: e.isEffectivelyDisabled,
		readonly: e.readOnly,
		invalid: e.computeValidationState().visibleErrors.length > 0
	};
}
function y(e) {
	let t = [...u()], n = s(e.sendOnEnter, e.pattern === "chat");
	return n !== "none" && t.push({
		keys: n === "enter" ? "Enter (Shift+Enter for new line)" : n === "shift-enter" ? "Shift+Enter" : n === "ctrl-enter" ? "Ctrl+Enter" : n === "meta-enter" ? "Cmd+Enter" : "Ctrl/Cmd+Enter",
		action: e.t("textAreaSendButton")
	}), t;
}
function b(e, t = {}) {
	let n = e.captureChangeSnapshot(), r = e.changeBaseline ?? n, { summary: i, changed: a } = c(r, n, e.accessibleName), o = a ? i : e.t("textAreaNoChanges");
	return e.changeBaseline = n, e.changeSummary = o, e.emit("text-area-change-summary", {
		summary: o,
		changed: a
	}), t.announce !== !1 && e.announceLevel !== "off" && e.announce(o), o;
}
function x() {
	return [
		"war-text-area-focus",
		"war-text-area-input",
		"war-text-area-select",
		"war-text-area-change",
		"war-text-area-blur",
		"war-text-area-validate",
		"war-text-area-invalid"
	];
}
function S(e, n, r) {
	let i = {
		id: `ver-${e.now()}-${e.versions.length + 1}`,
		value: e.value,
		...n ? { label: n } : {},
		...r ? { author: r } : {},
		timestamp: e.now()
	}, a = m(e.maxVersions) ?? 20;
	return e.versions = t([...e.versions, i], a), e.selectedVersionId = i.id, e.emit("text-area-version-save", {
		version: i,
		versions: [...e.versions]
	}), i;
}
function C(e, t) {
	let n = e.versions.find((e) => e.id === t);
	if (!n) return !1;
	let r = e.value;
	return e.controlled ? e.setValue(n.value) : e.commitEditedValue(n.value, n.value.length, n.value.length, "programmatic", { groupKind: "discrete" }), e.announce(e.t("textAreaVersionRestored")), e.emit("text-area-version-restore", {
		version: n,
		previousValue: r
	}), !0;
}
function w(e, t) {
	let n = t.body.trim();
	if (!n) return;
	let r = e.getActiveSelectionRange(), i = t.start ?? r.start, a = t.end ?? r.end, o = h(i, e.value.length), s = Math.max(o, h(a, e.value.length)), c = e.value.slice(o, s), l = {
		id: t.id ?? `ann-${e.now()}-${e.annotations.length + 1}`,
		start: o,
		end: s,
		quote: c,
		author: t.author,
		body: n,
		createdAt: e.now(),
		resolved: !1,
		replies: []
	};
	return e.annotations = [...e.annotations, l], e.activeAnnotationId = l.id, e.annotationComposerOpen = !1, e.annotationComposerText = "", e.announce(e.t("textAreaAnnotationAdded")), e.emit("text-area-annotations-change", { annotations: [...e.annotations] }), l;
}
function T(e) {
	let t = e.resolveEffectiveBoxConfig(), n = l(e.toolbar, e.toolbarPosition);
	return o({
		resizeEnabled: p(e.resize) !== "none",
		attachable: t.attachable,
		dropText: e.dropText,
		hasTooltip: !!e.tooltip.trim(),
		clearable: e.clearable,
		copyButton: t.copyButton,
		fullscreenEnabled: e.fullscreen,
		hasToolbar: n.headerItems.length > 0 || n.footerItems.length > 0 || e.historyControls || e.emojiPicker || e.snippets.length > 0 || e.findEnabled,
		hasSnippets: e.snippets.length > 0
	});
}
function E(t, n) {
	let i = n?.encoding ?? t.selectedEncoding ?? t.defaultEncoding, o = n?.lineEnding ?? t.selectedLineEnding ?? t.defaultLineEnding, s = n?.fileName?.trim() || `${t.name?.trim() || "notes"}.txt`, c = a(t.value, o), l = r(c, i), u = n?.mimeType || `text/plain;charset=${i}`, d = {
		fileName: s,
		encoding: i,
		lineEnding: o,
		size: l.byteLength
	};
	try {
		return e(t.ownerDocument, l, u, s), t.announce(t.t("textAreaExportSuccess", { name: s })), t.emit("text-area-export", d), {
			ok: !0,
			...d,
			content: c
		};
	} catch (e) {
		let n = e instanceof Error && e.message ? e.message : t.t("textAreaExportError");
		return t.announce(n), {
			ok: !1,
			...d,
			content: c,
			error: n
		};
	}
}
export { _ as applyRemoteChange, w as createAnnotation, S as createVersion, b as getChangesDescription, x as getEventOrderReference, v as getItemState, T as getKeyboardAlternatives, y as getShortcutReference, E as handleExportFile, C as restoreVersion };
