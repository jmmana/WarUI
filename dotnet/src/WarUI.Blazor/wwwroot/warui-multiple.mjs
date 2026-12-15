import { i as e, r as t, t as n } from "./warui-autocomplete-entry.mjs";
import { a as r, t as i } from "./warui-lit-html.mjs";
import { r as a } from "./warui-autocomplete-features.mjs";
import "./warui-lit.mjs";
import { t as o } from "./warui-if-defined.mjs";
a("multi", { MultiValueModel: e });
// packages/components/dist/components/autocomplete/autocomplete-feature-tags.js
function s(e) {
	if (!e.multiple) return i;
	let t = e.selection;
	e.tagOverflow === "auto" && t.length !== e.autoCount && (e.autoCount = t.length, e.autoVisible = void 0);
	let n = e.tagOverflow === "auto" ? e.autoVisible ?? t.length : e.maxVisibleTags ?? t.length, a = t.slice(0, n), s = t.length - a.length;
	return r`${a.map((t, n) => {
		let a = e.isTagLocked(t), s = e.tagText(t), c = e.tagTemplate?.({
			value: t,
			label: s,
			item: e.optionModel.find(t)?.item ?? t,
			locked: a
		});
		return r`<span
      part=${`tag${n === e.activeTag ? " tag-active" : ""}${a ? " tag-locked" : ""}${e.createdValues.has(t) ? " tag-created" : ""}${e.invalidTags.has(t) ? " tag-invalid" : ""}${e.pendingTags.has(t) ? " tag-pending" : ""} ${e.tagClass?.(t) ?? ""}`.trim()}
      data-index=${n}
      draggable=${o(e.reorderable && !a ? "true" : void 0)}
      @dragstart=${(t) => {
			e.dragFrom = n, t.dataTransfer?.setData("text/plain", s);
		}}
      @dragover=${(t) => {
			e.dragFrom >= 0 && t.preventDefault();
		}}
      @drop=${(t) => {
			t.preventDefault(), e.dropTag(n);
		}}
      @dragend=${() => {
			e.dragFrom = -1;
		}}
      @dblclick=${() => {
			e.editableTokens !== "off" && _(e, t) && v(e, n);
		}}
      >${e.tagEditing === n ? r`<input
                part="tag-edit"
                .value=${s}
                aria-invalid=${o(e.tagEditError ? "true" : void 0)}
                @keydown=${(t) => {
			t.stopPropagation(), t.key === "Enter" ? y(e, !0, t.target.value) : t.key === "Escape" && y(e, !1, "");
		}}
              />${e.tagEditError ? r`<span part="tag-edit-error" role="alert"
                      >${e.tagEditError}</span
                    >` : i}` : c ?? s}${!a && !e.disabled && !e.readonly ? r`<button
              part="tag-remove"
              type="button"
              tabindex="-1"
              aria-label=${`${e.removeLabel} ${s}`}
              @mousedown=${(e) => e.preventDefault()}
              @click=${() => e.multiModel.deselect(t)}
            >
              ×
            </button>` : i}</span
    >`;
	})}${s > 0 ? c(e, s, t.slice(n)) : i}`;
}
function c(e, t, n) {
	let a = e.overflowLabel?.(t) ?? `+${t}`;
	return e.overflowPopup ? r`<button
      part="tag tag-overflow"
      type="button"
      tabindex="-1"
      aria-haspopup="true"
      aria-expanded=${String(e.overflowPopupOpen)}
      @mousedown=${(e) => e.preventDefault()}
      @click=${() => e.setOverflowPopup(!e.overflowPopupOpen)}
      @keydown=${(t) => {
		t.key === "Escape" && e.overflowPopupOpen && (t.stopPropagation(), e.setOverflowPopup(!1));
	}}
    >
      ${a}</button
    >${e.overflowPopupOpen ? r`<div part="overflow-popup" role="group" aria-label="Hidden tags">
            ${n.map((t) => r`<span part="overflow-item"
                  >${e.tagText(t)}<button
                    part="tag-remove"
                    type="button"
                    tabindex="-1"
                    aria-label=${`${e.removeLabel} ${e.tagText(t)}`}
                    @mousedown=${(e) => e.preventDefault()}
                    @click=${() => e.multiModel.deselect(t)}
                  >
                    ×
                  </button></span
                >`)}
          </div>` : i}` : r`<span part="tag tag-overflow">${a}</span>`;
}
function l(e) {
	let t = e.pastePreview;
	return t ? r`<div part="paste-preview" role="group" aria-label="Paste preview">
    ${t.rows.map((e) => r`<label part="paste-row" data-status=${e.status}
          ><input
            type="checkbox"
            .checked=${e.selected}
            @change=${(t) => {
		e.selected = t.target.checked;
	}}
          />${e.text}<span part="paste-status">${e.status}</span></label
        >`)}
    <button
      part="paste-confirm"
      type="button"
      @click=${() => h(e)}
    >
      Add selected
    </button>
    <button
      part="paste-cancel"
      type="button"
      @click=${() => g(e)}
    >
      Cancel
    </button>
  </div>` : i;
}
function u(e, t) {
	let n = e.input, r = e.model.inputValue === "", i = e.multiModel, a = e.selection;
	if (t.key === "Backspace" && r && e.backspaceMode !== "off" && a.length > 0) {
		let n = a.length - 1;
		if (e.backspaceMode === "two-step" && e.pendingRemoval !== n) return e.pendingRemoval = n, e.activeTag = n, e.requestUpdate(), !0;
		let r = e.activeTag >= 0 ? e.activeTag : n;
		if (e.backspaceMode === "recall") {
			let n = e.tagText(a[r]);
			return i.deselect(a[r], "backspace"), e.typed = !0, e.model.setInputValue(n, { emitEvent: !0 }), e.emit("token-recall", { text: n }), t.preventDefault(), !0;
		}
		return i.deselect(a[r], "backspace"), e.pendingRemoval = -1, e.activeTag = -1, !0;
	}
	if (e.undoTokenize && e.tokenizeSnapshot && r && (t.ctrlKey || t.metaKey) && t.key.toLowerCase() === "z") {
		let n = e.tokenizeSnapshot;
		return e.tokenizeSnapshot = void 0, e.setValues(n.values), e.typed = !0, e.model.setInputValue(n.text, { emitEvent: !1 }), e.emit("tokenize-undo", { text: n.text }), t.preventDefault(), !0;
	}
	if (e.editableTokens !== "off" && t.key === "F2" && e.activeTag >= 0 && _(e, a[e.activeTag])) return v(e, e.activeTag), t.preventDefault(), !0;
	if ((t.key === "ArrowLeft" || t.key === "ArrowRight") && a.length > 0 && (e.activeTag >= 0 || n?.selectionStart === 0 && r)) {
		if (t.altKey && e.reorderable && e.activeTag >= 0) {
			let n = e.activeTag + (t.key === "ArrowLeft" ? -1 : 1);
			return i.reorder(e.activeTag, n) && (e.activeTag = n), t.preventDefault(), e.requestUpdate(), !0;
		}
		let n = t.key === "ArrowLeft" === e.isRtl ? 1 : -1, r = (e.activeTag < 0 ? a.length : e.activeTag) + n;
		return e.activeTag = r >= a.length || r < 0 ? -1 : r, e.emit("tag-focus", { index: e.activeTag }), t.preventDefault(), e.requestUpdate(), !0;
	}
	return (t.key === "Delete" || t.key === "Backspace") && e.activeTag >= 0 ? (i.deselect(a[e.activeTag], "api"), e.activeTag = -1, t.preventDefault(), !0) : t.key === "Enter" && !(e.open && e.tracker.active) && e.model.inputValue.trim() ? (t.preventDefault(), d(e, e.model.inputValue) && e.resetQuery(), !0) : !1;
}
function d(e, t) {
	let r = e.entryText(t);
	if (!r) return !1;
	let i = (t) => n(t, e.duplicateCompare), a = e.optionModel.options.find((e) => i(e.label) === i(r));
	if (a && e.matchExistingOnCreate) {
		let t = e.optionModel.committedOf(a);
		return e.multiModel.has(t) && e.duplicatePolicy !== "allow" ? (e.emit("duplicate", {
			text: r,
			policy: e.duplicatePolicy
		}), e.reject(r, "duplicate")) : e.multiModel.select(t);
	}
	if (!e.freeText) return !1;
	if (e.maxEntryLength && r.length > e.maxEntryLength) return e.reject(r, "max-length");
	if (e.maxCreated !== void 0 && e.createdValues.size >= e.maxCreated) return e.emit("limit", {
		kind: "created",
		limit: e.maxCreated
	}), e.reject(r, "max-created");
	if (e.duplicatePolicy !== "allow" && e.selection.some((t) => i(e.tagText(t)) === i(r))) return e.emit("duplicate", {
		text: r,
		policy: e.duplicatePolicy
	}), e.activeTag = e.selection.findIndex((t) => i(e.tagText(t)) === i(r)), e.reject(r, "duplicate");
	let o = e.validateEntry?.(r);
	return o instanceof Promise ? (o.then((t) => f(e, r, t)), !0) : f(e, r, o ?? !0);
}
function f(e, t, n) {
	if (n !== !0) {
		let r = typeof n == "string" ? n : void 0;
		return e.invalidBehavior === "keep" ? (e.invalidTags.set(t, r ?? "invalid"), e.tagLabels.set(t, t), e.multiModel.select(t, "create"), !0) : e.reject(t, "invalid", r);
	}
	e.tagLabels.set(t, t), e.createdValues.add(t);
	let r = e.multiModel.select(t, "create");
	if (r && e.onCreate) {
		let n = e.onCreate(t);
		n instanceof Promise && (e.pendingTags.add(t), e.requestUpdate(), n.then(() => {
			e.pendingTags.delete(t), e.requestUpdate();
		}, () => {
			e.pendingTags.delete(t), e.createdValues.delete(t), e.multiModel.deselect(t, "api"), e.emit("create-error", { text: t });
		}));
	}
	return r && (e.emit("create", { text: t }), e.announce(`${t} created`)), r;
}
function p(e, n) {
	let r = t(n, e.tokenSeparatorPattern ?? e.tokenSeparators, {
		quote: e.quoteChar,
		...e.maxPasteEntries ? { maxEntries: e.maxPasteEntries } : {}
	});
	if (e.pastePreviewThreshold !== void 0 && r.length > e.pastePreviewThreshold) {
		let t = new Set(e.selection.map((t) => e.tagText(t).toLowerCase())), n = /* @__PURE__ */ new Set(), i = r.map((e) => {
			let r = e.trim().toLowerCase(), i = r ? t.has(r) ? "existing" : n.has(r) ? "duplicate" : "new" : "invalid";
			return n.add(r), {
				text: e,
				status: i,
				selected: i === "new"
			};
		});
		return e.pastePreview = { rows: i }, e.emit("paste-preview", { rows: i.map((e) => ({ ...e })) }), e.requestUpdate(), 0;
	}
	return m(e, n, r);
}
function m(e, t, n) {
	let r = e.selection, i = 0;
	for (let t of n) d(e, t) && i++;
	return i > 0 && (e.tokenizeSnapshot = {
		values: r,
		text: t
	}), e.announce(`${i} of ${n.length} entries added`), i;
}
function h(e) {
	let t = e.pastePreview?.rows.filter((e) => e.selected) ?? [];
	e.pastePreview = void 0;
	let n = m(e, t.map((e) => e.text).join("\n"), t.map((e) => e.text));
	return e.requestUpdate(), n;
}
function g(e) {
	e.pastePreview = void 0, e.requestUpdate();
}
function _(e, t) {
	return (e.editableTokens === "all" || e.editableTokens === "created" && e.createdValues.has(t)) && !e.isTagLocked(t);
}
function v(e, t) {
	e.tagEditing = t, e.tagEditError = "", e.requestUpdate(), e.updateComplete.then(() => e.shadowRoot?.querySelector("[part=tag-edit]")?.focus());
}
function y(e, t, n) {
	let r = e.tagEditing, i = e.selection[r];
	!t || n.trim() === e.tagText(i) ? (e.tagEditing = -1, e.requestUpdate()) : (e.multiModel.deselect(i, "api"), d(e, n) ? (e.emit("token-edit", {
		from: e.tagText(i),
		to: n
	}), e.tagEditing = -1) : (e.multiModel.select(i, "api"), e.tagEditError = e.invalidTags.get(n) ?? "Invalid entry"), e.requestUpdate());
}
a("tags", {
	renderTags: s,
	renderOverflowChip: c,
	renderPastePreview: l,
	multiKeydown: u,
	addTag: d,
	finishEntry: f,
	tokenize: p,
	commitTokens: m,
	confirmPastePreview: h,
	cancelPastePreview: g,
	tagEditable: _,
	startTagEdit: v,
	finishTagEdit: y
});
