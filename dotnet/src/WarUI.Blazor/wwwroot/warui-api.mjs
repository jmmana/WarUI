import { _ as e, a as t, p as n, u as r, y as i } from "./warui-text-area-collaboration-helpers.mjs";
import { T as a, p as o, t as s, w as c } from "./warui-text-area-a11y-helpers.mjs";
import { C as l, T as u, _ as d } from "./warui-text-area-editing-helpers.mjs";
import { a as f, v as p, y as m } from "./warui-text-area-helpers.mjs";
// packages/components/dist/components/text-area/features/api.js
function h(e) {
	let t = (t) => {
		let n = Number(e.getAttribute(t));
		return Number.isInteger(n) && n > 0 ? n : void 0;
	}, n = e.getLineItems(), r = n.find((e) => e.active), i = l(e.triggers, e.mentions.length > 0).length > 0;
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
function g(e) {
	let t = [...d()], n = c(e.sendOnEnter, e.pattern === "chat");
	return n !== "none" && t.push({
		keys: n === "enter" ? "Enter (Shift+Enter for new line)" : n === "shift-enter" ? "Shift+Enter" : n === "ctrl-enter" ? "Ctrl+Enter" : n === "meta-enter" ? "Cmd+Enter" : "Ctrl/Cmd+Enter",
		action: e.t("textAreaSendButton")
	}), t;
}
function _(e, t = {}) {
	let n = e.captureChangeSnapshot(), r = e.changeBaseline ?? n, { summary: i, changed: a } = o(r, n, e.accessibleName), s = a ? i : e.t("textAreaNoChanges");
	return e.changeBaseline = n, e.changeSummary = s, e.emit("text-area-change-summary", {
		summary: s,
		changed: a
	}), t.announce !== !1 && e.announceLevel !== "off" && e.announce(s), s;
}
function v() {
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
function y(e, t, n) {
	let r = {
		id: `ver-${e.now()}-${e.versions.length + 1}`,
		value: e.value,
		...t ? { label: t } : {},
		...n ? { author: n } : {},
		timestamp: e.now()
	}, a = p(e.maxVersions) ?? 20;
	return e.versions = i([...e.versions, r], a), e.selectedVersionId = r.id, e.emit("text-area-version-save", {
		version: r,
		versions: [...e.versions]
	}), r;
}
function b(e, t) {
	let n = e.versions.find((e) => e.id === t);
	if (!n) return !1;
	let r = e.value;
	return e.controlled ? e.setValue(n.value) : e.commitEditedValue(n.value, n.value.length, n.value.length, "programmatic", { groupKind: "discrete" }), e.announce(e.t("textAreaVersionRestored")), e.emit("text-area-version-restore", {
		version: n,
		previousValue: r
	}), !0;
}
function x(e, t) {
	let n = t.body.trim();
	if (!n) return;
	let r = e.getActiveSelectionRange(), i = t.start ?? r.start, a = t.end ?? r.end, o = f(i, e.value.length), s = Math.max(o, f(a, e.value.length)), c = e.value.slice(o, s), l = {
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
function S(e) {
	let t = e.resolveEffectiveBoxConfig(), n = a(e.toolbar, e.toolbarPosition);
	return s({
		resizeEnabled: m(e.resize) !== "none",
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
function C(e, t) {
	let i = t?.encoding ?? e.selectedEncoding ?? e.defaultEncoding, a = t?.lineEnding ?? e.selectedLineEnding ?? e.defaultLineEnding, o = t?.fileName?.trim() || `${e.name?.trim() || "notes"}.txt`, s = n(e.value, a), c = r(s, i), l = t?.mimeType || `text/plain;charset=${i}`;
	try {
		if (typeof Blob < "u" && typeof URL < "u" && typeof URL.createObjectURL == "function") {
			let t = new Blob([c], { type: l }), n = URL.createObjectURL(t), r = e.ownerDocument.createElement("a");
			r.href = n, r.download = o, r.style.display = "none", e.ownerDocument.body.append(r), r.click(), r.remove(), typeof URL.revokeObjectURL == "function" && URL.revokeObjectURL(n);
		}
		return e.announce(e.t("textAreaExportSuccess", { name: o })), e.emit("text-area-export", {
			fileName: o,
			encoding: i,
			lineEnding: a,
			size: c.byteLength
		}), {
			ok: !0,
			fileName: o,
			encoding: i,
			lineEnding: a,
			size: c.byteLength,
			content: s
		};
	} catch (t) {
		let n = t instanceof Error && t.message ? t.message : e.t("textAreaExportError");
		return e.announce(n), {
			ok: !1,
			fileName: o,
			encoding: i,
			lineEnding: a,
			size: c.byteLength,
			content: s,
			error: n
		};
	}
}
function w(n, r) {
	if (!r || typeof r != "object") return !1;
	let i = n.value, a = n.textareaElement, o = a ? a.selectionStart : n.selectionStart ?? i.length, s = a ? a.selectionEnd : n.selectionEnd ?? o, c = t(i, o, s, r);
	n.pendingInternalValue = c.value, n.value = c.value, n.committedValue = c.value, n.selectionStart = c.selectionStart, n.selectionEnd = c.selectionEnd, n.savedSelection = {
		start: c.selectionStart,
		end: c.selectionEnd
	}, n.mentionTokens = u(n.mentionTokens, c.value), n.annotations = e(n.annotations, i, c.value), a && (a.value = c.value, n.applySelectionToElement(c.selectionStart, c.selectionEnd)), n.syncFormValue(), n.syncHostFlags(), n.resolveEffectiveBoxConfig().autoGrow && n.syncAutoGrow(), n.emitMentionsIfChanged();
	let l = n.now();
	return l - n.lastRemoteAnnounceAt > 1200 && (n.lastRemoteAnnounceAt = l, n.announce(r.author ? n.t("textAreaRemoteEditedBy", { author: r.author }) : n.t("textAreaRemoteUpdated"))), n.emit("text-area-remote-change", {
		change: r,
		value: c.value,
		previousValue: i,
		selectionStart: c.selectionStart,
		selectionEnd: c.selectionEnd
	}), !0;
}
export { x as addAnnotation, w as applyRemoteChange, _ as describeChanges, C as exportFile, v as getEventOrderReference, h as getItemState, S as getKeyboardAlternatives, g as getShortcutReference, b as restoreVersion, y as saveVersion };
