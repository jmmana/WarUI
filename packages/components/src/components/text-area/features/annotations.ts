/** annotations: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { css, html, nothing } from 'lit';
import type { WarTextAreaAnnotation, WarTextAreaAnnotationReply } from '../text-area-collaboration-helpers.js';

export const styles = css`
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

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderAnnotationsSection(h: Host) {
  if (!h.annotationComposerOpen && h.annotations.length === 0) {
    return nothing;
  }
  const active = h.annotations.find(
    (a: WarTextAreaAnnotation) => a.id === h.activeAnnotationId,
  );
  return html`<div class="panel-section">
    ${h.annotationComposerOpen
      ? html`<div part="annotation-composer" class="annotation-thread">
          <input
            type="text"
            class="inline-mini-input"
            placeholder=${h.getMessage('textAreaAnnotationPlaceholder')}
            aria-label=${h.getMessage('textAreaAnnotationPlaceholder')}
            .value=${h.annotationComposerText}
            @input=${(e: Event) => {
              h.annotationComposerText = (
                e.target as HTMLInputElement
              ).value;
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                h.addAnnotation({ body: h.annotationComposerText });
              } else if (e.key === 'Escape') {
                e.preventDefault();
                h.annotationComposerOpen = false;
              }
            }}
          />
          <div class="draft-bar-actions">
            <button
              type="button"
              class="tool-btn"
              @click=${() =>
                h.addAnnotation({ body: h.annotationComposerText })}
            >
              ${h.getMessage('textAreaAnnotationSubmit')}
            </button>
            <button
              type="button"
              class="tool-btn"
              @click=${() => {
                h.annotationComposerOpen = false;
              }}
            >
              ${h.getMessage('textAreaAnnotationCancel')}
            </button>
          </div>
        </div>`
      : nothing}
    ${h.annotations.length > 0
      ? html`<div
          part="annotation-markers"
          class="annotation-markers"
          role="list"
          aria-label=${h.getMessage('textAreaAnnotationsLabel')}
        >
          ${h.annotations.map((ann: WarTextAreaAnnotation) => {
            const isOpen = h.activeAnnotationId === ann.id;
            const quote =
              ann.quote ||
              h.value.slice(ann.start, ann.end) ||
              '...';
            return html`<button
              type="button"
              role="listitem"
              part="annotation-marker"
              class=${`annotation-marker ${isOpen ? 'is-active' : ''} ${
                ann.resolved ? 'is-resolved' : ''
              }`}
              aria-expanded=${isOpen ? 'true' : 'false'}
              aria-label=${h.getMessage('textAreaAnnotationMarkerLabel', {
                quote,
                body: ann.body,
              })}
              @click=${() =>
                h.openAnnotation(isOpen ? null : ann.id)}
            >
              <span>“${quote.slice(0, 24)}”</span>
              <span>${ann.body.slice(0, 28)}</span>
              ${ann.replies && ann.replies.length > 0
                ? html`<span class="option-meta">(${ann.replies.length})</span>`
                : nothing}
            </button>`;
          })}
        </div>`
      : nothing}
    ${active
      ? html`<div
          part="annotation-thread"
          class="annotation-thread"
          role="region"
          aria-label=${h.getMessage('textAreaAnnotationsLabel')}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              h.openAnnotation(null);
            }
          }}
        >
          <div class="panel-header">
            <span>${active.author ?? h.getMessage('textAreaAnnotationsLabel')}</span>
            <span class="draft-bar-actions">
              <button
                type="button"
                class="tool-btn"
                @click=${() =>
                  h.resolveAnnotation(active.id, !active.resolved)}
              >
                ${active.resolved
                  ? h.getMessage('textAreaAnnotationReopen')
                  : h.getMessage('textAreaAnnotationResolve')}
              </button>
              <button
                type="button"
                class="tool-btn"
                aria-label=${h.getMessage('textAreaAnnotationClose')}
                @click=${() => h.openAnnotation(null)}
              >
                ×
              </button>
            </span>
          </div>
          ${active.quote
            ? html`<blockquote class="annotation-quote">
                ${active.quote}
              </blockquote>`
            : nothing}
          <div>${active.body}</div>
          ${(active.replies ?? []).map(
            (rep: WarTextAreaAnnotationReply) => html`<div part="annotation-reply" class="annotation-reply">
              ${rep.author ? html`<strong>${rep.author}: </strong>` : nothing}
              <span>${rep.body}</span>
            </div>`,
          )}
          ${!h.disabled && !h.readOnly
            ? html`<div class="draft-bar-actions">
                <input
                  type="text"
                  part="annotation-reply-input"
                  class="inline-mini-input"
                  placeholder=${h.getMessage('textAreaAnnotationReplyPlaceholder')}
                  aria-label=${h.getMessage('textAreaAnnotationReplyPlaceholder')}
                  .value=${h.annotationReplyText}
                  @input=${(e: Event) => {
                    h.annotationReplyText = (
                      e.target as HTMLInputElement
                    ).value;
                  }}
                  @keydown=${(e: KeyboardEvent) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      h.replyToAnnotation(
                        active.id,
                        h.annotationReplyText,
                      );
                    }
                  }}
                />
                <button
                  type="button"
                  class="tool-btn"
                  @click=${() =>
                    h.replyToAnnotation(
                      active.id,
                      h.annotationReplyText,
                    )}
                >
                  ${h.getMessage('textAreaAnnotationReplySubmit')}
                </button>
              </div>`
            : nothing}
        </div>`
      : nothing}
  </div>`;
}
