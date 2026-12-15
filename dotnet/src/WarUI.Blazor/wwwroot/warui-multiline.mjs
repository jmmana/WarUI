import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-if-defined.mjs";
import { n as i, r as a, t as o } from "./warui-text-box-multiline.mjs";
// packages/components/dist/components/text-box/features/multiline.js
var s = e`
  textarea[data-resize='vertical'] {
    resize: vertical;
  }
  textarea[data-resize='horizontal'] {
    resize: horizontal;
  }
  textarea[data-resize='both'] {
    resize: both;
  }
  textarea[data-wrap='anywhere'] {
    word-break: break-all;
  }
  textarea[data-wrap='off'] {
    white-space: pre;
    overflow-x: auto;
  }
  .grip {
    align-self: flex-end;
  }
`, c = /* @__PURE__ */ new WeakSet(), l = (e) => e;
function u(e, t) {
	let n = getComputedStyle(e).direction === "rtl" ? -1 : 1, r = e.resizeStep, i = e.getSize(), a = e.resize === "vertical" || e.resize === "both", o = e.resize === "horizontal" || e.resize === "both";
	if (a && t.key === "ArrowDown") i.height += r;
	else if (a && t.key === "ArrowUp") i.height -= r;
	else if (o && t.key === "ArrowRight") i.width += r * n;
	else if (o && t.key === "ArrowLeft") i.width -= r * n;
	else if (t.key === "Home") return e.resetSize();
	else return;
	t.preventDefault(), e.setSize({
		...a && { height: i.height },
		...o && { width: i.width }
	}), l(e).emit("size-change", e.getSize());
}
function d(e, t) {
	let n = l(e), r = t.currentTarget;
	if (t.key === "Escape" && c.add(e), t.key === "Tab" && e.tabBehavior === "insert") {
		if (c.has(e) || e.readonly || n.blocked) {
			c.delete(e);
			return;
		}
		t.preventDefault();
		let i = a(r.value, r.selectionStart ?? 0, r.selectionEnd ?? 0, e.insertSpaces ? " ".repeat(e.tabSize) : "	", t.shiftKey);
		r.value = i.text, r.setSelectionRange(i.start, i.end), n.edit(r);
	} else t.key !== "Escape" && c.delete(e), t.key === "Enter" && (t.ctrlKey || t.metaKey || e.enterBehavior === "send" && !t.shiftKey) && (t.preventDefault(), t.repeat || n.blocked || (n.commit(), n.emit("submit", { value: n.text }), e.form?.requestSubmit()));
}
function f(e, i, a, o, s, c) {
	let d = l(e);
	return t`<textarea
      id=${i}
      part="input"
      rows=${e.autoGrow ? e.minRows ?? e.rows : e.rows}
      wrap=${e.wrap === "off" ? "off" : "soft"}
      data-wrap=${e.wrap}
      cols=${r(e.cols)}
      data-resize=${e.resize}
      .value=${d.composing ? e.inputElement?.value ?? "" : d.text}
      placeholder=${r(e.placeholder || void 0)}
      enterkeyhint=${r(e.enterKeyHint || (e.enterBehavior === "send" ? "send" : void 0))}
      spellcheck=${r(e.spellCheck || void 0)}
      autocapitalize=${r(e.autocapitalize || void 0)}
      autocomplete=${r(e.autocomplete || void 0)}
      inputmode=${r(e.inputMode || void 0)}
      ?autofocus=${e.autofocus}
      ?required=${e.required}
      ?disabled=${d.blocked}
      ?readonly=${e.readonly}
      aria-label=${r(a || void 0)}
      aria-invalid=${r(o ? "true" : void 0)}
      aria-errormessage=${r(s ? `${i}-error` : void 0)}
      aria-describedby=${r(c || void 0)}
      @animationstart=${d.autofillStart}
      @input=${d.handleInput}
      @focus=${d.handleFocus}
      @paste=${d.handlePaste}
      dir=${r(e.textDirection || void 0)}
      @keydown=${d.handleKey}
      @blur=${d.handleBlur}
      @compositionstart=${() => {
		d.composing = !0;
	}}
      @compositionend=${d.compositionEnd}
    ></textarea
    >${e.resize === "none" ? n : t`<button
            type="button"
            class="action grip"
            part="resize-handle"
            aria-label=${`${e.label || "Field"}: resize with arrow keys, Home resets`}
            @keydown=${(t) => u(e, t)}
          >
            <span aria-hidden="true">⇲</span>
          </button>`}`;
}
export { o as grow, i as hardWrap, d as key, f as render, s as styles };
