/** annotations: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { css, html, nothing, type TemplateResult } from 'lit';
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
    ${renderAnnotationComposer(h)}
    ${renderAnnotationMarkers(h)}
    ${active
      ? html`<div
          part="annotation-thread"
          class="annotation-thread"
          role="region"
          aria-label=${h.t('textAreaAnnotationsLabel')}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              h.openAnnotation(null);
            }
          }}
        >
          ${renderAnnotationThreadHeader(h, active)}
          ${renderAnnotationQuote(active)}
          <div>${active.body}</div>
          ${renderAnnotationReply(active)}
          ${renderAnnotationReplyInput(h, active)}
        </div>`
      : nothing}
  </div>`;
}

/** Render the annotation thread header section. */
function renderAnnotationThreadHeader(h: Host, active: any): TemplateResult<1> {
  return html`<div class="panel-header">
            <span>${active.author ?? h.t('textAreaAnnotationsLabel')}</span>
            <span class="draft-bar-actions">
              <button
                type="button"
                class="tool-btn"
                @click=${() =>
                  h.resolveAnnotation(active.id, !active.resolved)}
              >
                ${active.resolved
                  ? h.t('textAreaAnnotationReopen')
                  : h.t('textAreaAnnotationResolve')}
              </button>
              <button
                type="button"
                class="tool-btn"
                aria-label=${h.t('textAreaAnnotationClose')}
                @click=${() => h.openAnnotation(null)}
              >
                ×
              </button>
            </span>
          </div>`;
}


/** Render the annotation quote section. */
function renderAnnotationQuote(active: any): TemplateResult<1> | typeof nothing {
  return active.quote
            ? html`<blockquote class="annotation-quote">
                ${active.quote}
              </blockquote>`
            : nothing;
}


/** Render the annotation composer section. */
function renderAnnotationComposer(h: Host): TemplateResult<1> | typeof nothing {
  return h.annotationComposerOpen
      ? html`<div part="annotation-composer" class="annotation-thread">
          <input
            type="text"
            class="inline-mini-input"
            placeholder=${h.t('textAreaAnnotationPlaceholder')}
            aria-label=${h.t('textAreaAnnotationPlaceholder')}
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
              ${h.t('textAreaAnnotationSubmit')}
            </button>
            <button
              type="button"
              class="tool-btn"
              @click=${() => {
                h.annotationComposerOpen = false;
              }}
            >
              ${h.t('textAreaAnnotationCancel')}
            </button>
          </div>
        </div>`
      : nothing;
}

/** Render the annotation markers section. */
function renderAnnotationMarkers(h: Host): TemplateResult<1> | typeof nothing {
  return h.annotations.length > 0
      ? html`<div
          part="annotation-markers"
          class="annotation-markers"
          role="list"
          aria-label=${h.t('textAreaAnnotationsLabel')}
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
              aria-label=${h.t('textAreaAnnotationMarkerLabel', {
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
      : nothing;
}

/** Render the annotation reply section. */
function renderAnnotationReply(active: any): unknown {
  return (active.replies ?? []).map(
            (rep: WarTextAreaAnnotationReply) => html`<div part="annotation-reply" class="annotation-reply">
              ${rep.author ? html`<strong>${rep.author}: </strong>` : nothing}
              <span>${rep.body}</span>
            </div>`,
          );
}

/** Render the annotation reply input section. */
function renderAnnotationReplyInput(h: Host, active: any): TemplateResult<1> | typeof nothing {
  return !h.disabled && !h.readOnly
            ? html`<div class="draft-bar-actions">
                <input
                  type="text"
                  part="annotation-reply-input"
                  class="inline-mini-input"
                  placeholder=${h.t('textAreaAnnotationReplyPlaceholder')}
                  aria-label=${h.t('textAreaAnnotationReplyPlaceholder')}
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
                  ${h.t('textAreaAnnotationReplySubmit')}
                </button>
              </div>`
            : nothing;
}

