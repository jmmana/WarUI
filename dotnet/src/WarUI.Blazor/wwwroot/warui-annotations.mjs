import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
// packages/components/dist/components/text-area/features/annotations.js
var r = e`
  .annotation-thread {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.35rem);
    padding: var(--war-space-xs, 0.45rem);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface);
  }

  .annotation-quote {
    margin: 0;
    padding-inline-start: var(--war-space-xs, 0.4rem);
    border-inline-start: 2px solid var(--war-color-warning);
    color: var(--war-color-on-surface-muted, GrayText);
    font-style: italic;
  }

  .annotation-reply {
    padding: var(--war-space-2xs, 0.25rem) var(--war-space-xs, 0.4rem);
    border-radius: var(--war-radius-sm, 0.25rem);
    background: var(--war-color-surface-subtle, var(--war-color-surface));
  }
`;
function i(e) {
	if (!e.annotationComposerOpen && e.annotations.length === 0) return n;
	let r = e.annotations.find((t) => t.id === e.activeAnnotationId);
	return t`<div class="panel-section">
    ${s(e)}
    ${c(e)}
    ${r ? t`<div
          part="annotation-thread"
          class="annotation-thread"
          role="region"
          aria-label=${e.t("textAreaAnnotationsLabel")}
          @keydown=${(t) => {
		t.key === "Escape" && (t.preventDefault(), e.openAnnotation(null));
	}}
        >
          ${a(e, r)}
          ${o(r)}
          <div>${r.body}</div>
          ${l(r)}
          ${u(e, r)}
        </div>` : n}
  </div>`;
}
function a(e, n) {
	return t`<div class="panel-header">
            <span>${n.author ?? e.t("textAreaAnnotationsLabel")}</span>
            <span class="draft-bar-actions">
              <button
                type="button"
                class="tool-btn"
                @click=${() => e.resolveAnnotation(n.id, !n.resolved)}
              >
                ${n.resolved ? e.t("textAreaAnnotationReopen") : e.t("textAreaAnnotationResolve")}
              </button>
              <button
                type="button"
                class="tool-btn"
                aria-label=${e.t("textAreaAnnotationClose")}
                @click=${() => e.openAnnotation(null)}
              >
                ×
              </button>
            </span>
          </div>`;
}
function o(e) {
	return e.quote ? t`<blockquote class="annotation-quote">
                ${e.quote}
              </blockquote>` : n;
}
function s(e) {
	return e.annotationComposerOpen ? t`<div part="annotation-composer" class="annotation-thread">
          <input
            type="text"
            class="inline-mini-input"
            placeholder=${e.t("textAreaAnnotationPlaceholder")}
            aria-label=${e.t("textAreaAnnotationPlaceholder")}
            .value=${e.annotationComposerText}
            @input=${(t) => {
		e.annotationComposerText = t.target.value;
	}}
            @keydown=${(t) => {
		t.key === "Enter" ? (t.preventDefault(), e.addAnnotation({ body: e.annotationComposerText })) : t.key === "Escape" && (t.preventDefault(), e.annotationComposerOpen = !1);
	}}
          />
          <div class="draft-bar-actions">
            <button
              type="button"
              class="tool-btn"
              @click=${() => e.addAnnotation({ body: e.annotationComposerText })}
            >
              ${e.t("textAreaAnnotationSubmit")}
            </button>
            <button
              type="button"
              class="tool-btn"
              @click=${() => {
		e.annotationComposerOpen = !1;
	}}
            >
              ${e.t("textAreaAnnotationCancel")}
            </button>
          </div>
        </div>` : n;
}
function c(e) {
	return e.annotations.length > 0 ? t`<div
          part="annotation-markers"
          class="annotation-markers"
          role="list"
          aria-label=${e.t("textAreaAnnotationsLabel")}
        >
          ${e.annotations.map((r) => {
		let i = e.activeAnnotationId === r.id, a = r.quote || e.value.slice(r.start, r.end) || "...";
		return t`<button
              type="button"
              role="listitem"
              part="annotation-marker"
              class=${`annotation-marker ${i ? "is-active" : ""} ${r.resolved ? "is-resolved" : ""}`}
              aria-expanded=${i ? "true" : "false"}
              aria-label=${e.t("textAreaAnnotationMarkerLabel", {
			quote: a,
			body: r.body
		})}
              @click=${() => e.openAnnotation(i ? null : r.id)}
            >
              <span>“${a.slice(0, 24)}”</span>
              <span>${r.body.slice(0, 28)}</span>
              ${r.replies && r.replies.length > 0 ? t`<span class="option-meta">(${r.replies.length})</span>` : n}
            </button>`;
	})}
        </div>` : n;
}
function l(e) {
	return (e.replies ?? []).map((e) => t`<div part="annotation-reply" class="annotation-reply">
              ${e.author ? t`<strong>${e.author}: </strong>` : n}
              <span>${e.body}</span>
            </div>`);
}
function u(e, r) {
	return !e.disabled && !e.readOnly ? t`<div class="draft-bar-actions">
                <input
                  type="text"
                  part="annotation-reply-input"
                  class="inline-mini-input"
                  placeholder=${e.t("textAreaAnnotationReplyPlaceholder")}
                  aria-label=${e.t("textAreaAnnotationReplyPlaceholder")}
                  .value=${e.annotationReplyText}
                  @input=${(t) => {
		e.annotationReplyText = t.target.value;
	}}
                  @keydown=${(t) => {
		t.key === "Enter" && (t.preventDefault(), e.replyToAnnotation(r.id, e.annotationReplyText));
	}}
                />
                <button
                  type="button"
                  class="tool-btn"
                  @click=${() => e.replyToAnnotation(r.id, e.annotationReplyText)}
                >
                  ${e.t("textAreaAnnotationReplySubmit")}
                </button>
              </div>` : n;
}
export { i as renderAnnotationsSection, r as styles };
