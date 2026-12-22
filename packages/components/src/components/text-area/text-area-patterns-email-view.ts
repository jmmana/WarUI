import { formatQuotedEmailReply } from './text-area-patterns-helpers.js';
import { normalizeNonNegativeLimit, countText, normalizeCountMode, getPositiveLimit } from './text-area-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render email controls for the text area. */
export function renderEmailControls(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (host.pattern !== 'email') return nothing;
  const hasQuoted = Boolean(host.quotedText.trim());
  const hasSig = Boolean(host.signature.trim());
  if (!hasQuoted && !hasSig) return nothing;
  return html`<div part="email-bar" class="email-bar">
    <div class="tab-strip">
      ${
        hasSig
          ? html`<button
              type="button"
              part="email-signature-btn"
              class="tool-btn"
              ?disabled=${host.isEffectivelyDisabled || host.readOnly}
              @click=${() => host.insertSignature()}
            >
              ${getMessage(host, 'textAreaEmailInsertSignature')}
            </button>`
          : nothing
      }
      ${
        hasQuoted
          ? html`<button
              type="button"
              class="tool-btn"
              aria-expanded=${host.isIncludeQuotedReply ? 'true' : 'false'}
              @click=${() => {
                host.isIncludeQuotedReply = !host.isIncludeQuotedReply;
              }}
            >
              ${getMessage(host, 'textAreaEmailQuotedToggle')}
            </button>`
          : nothing
      }
    </div>
    ${
      hasQuoted && host.isIncludeQuotedReply
        ? html`<div part="email-quoted" class="email-quoted">
            <pre>${formatQuotedEmailReply(host.quotedText)}</pre>
          </div>`
        : nothing
    }
  </div>`;
}

/** Render review controls for the text area. */
export function renderReviewControls( host: WarTextAreaHost, ): typeof nothing | TemplateResult<1> {
  if (host.pattern !== 'review') return nothing;
  const maxStars = getPositiveLimit(host.maxRating) ?? 5;
  const tags = host.reviewTags.length > 0
      ? host.reviewTags
      : [ getMessage(host, 'textAreaReviewTagQuality'), getMessage(host, 'textAreaReviewTagValue'), getMessage(host, 'textAreaReviewTagEasyToUse'), getMessage(host, 'textAreaReviewTagSupport'),
        ];
  const minLen = normalizeNonNegativeLimit(host.minLength) ?? 20;
  const chars = countText( host.value,
    normalizeCountMode(host.countMode), getLocale(host),
  );
  const remaining = Math.max(0, minLen - chars);

  return html`<div part="review-controls" class="review-controls">
      <div
        class="review-stars"
        role="radiogroup"
        aria-label=${getMessage(host, 'textAreaReviewRatingLabel')}
      >
        ${renderSection(host, maxStars)}
      </div>
      <div
        class="review-tags"
        role="group"
        aria-label=${getMessage(host, 'textAreaReviewTagsLabel')}
      >
        ${renderReviewTag(host, tags)}
      </div>
      ${renderOptionMeta(host, minLen, remaining)}
    </div>`;
}

/** Render the section section. */
function renderSection(host: WarTextAreaHost, maxStars: number): TemplateResult<1>[] {
  return Array.from({ length: maxStars }, (_, idx) => {
          const star = idx + 1;
          const active = star <= host.rating;
          return html`<button
          type="button"
          class=${`review-star ${active ? 'is-active' : ''}`}
          role="radio"
          aria-checked=${host.rating === star ? 'true' : 'false'}
          aria-label=${getMessage(host, 'textAreaReviewStarLabel', {
            stars: star,
            max: maxStars,
          })}
          ?disabled=${host.isEffectivelyDisabled || host.readOnly}
          @click=${() => { host.rating = host.rating === star ? 0 : star;
          }}
        >
          ${active ? '★' : '☆'}
        </button>`;
        });
}

/** Render the review tag section. */
function renderReviewTag(host: WarTextAreaHost, tags: readonly string[]): TemplateResult<1>[] {
  return tags.map((tag) => {
          const pressed = host.selectedTags.includes(tag);
          return html`<button
          type="button"
          class="review-tag"
          aria-pressed=${pressed ? 'true' : 'false'}
          ?disabled=${host.isEffectivelyDisabled || host.readOnly}
          @click=${() => { host.selectedTags = pressed
              ? host.selectedTags.filter((t) => t !== tag)
              : [...host.selectedTags, tag];
          }}
        >
          ${tag}
        </button>`;
        });
}

/** Render the option meta section. */
function renderOptionMeta(host: WarTextAreaHost, minLen: number, remaining: number): TemplateResult<1> | typeof nothing {
  return minLen > 0
        ? html`<span id=${host.reviewHintId} class="option-meta">
          ${remaining > 0
            ? getMessage(host, 'textAreaReviewMinHint', { remaining })
            : getMessage(host, 'textAreaReviewMinMet')}
        </span>`
        : nothing;
}

/** Render note preview for the text area. */
export function renderNotePreview(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (host.pattern !== 'note' && !host.deriveTitle) return nothing;
  if (host.deriveTitle === false) return nothing;
  const parts = host.getNoteParts();
  return html`<div
    part="note-preview"
    id=${host.notePreviewId}
    class="note-preview"
    role="region"
    aria-label=${getMessage(host, 'textAreaNotePreviewLabel', { title: parts.title })}
  >
    <span part="note-title" class="note-title">${parts.title}</span>
    ${
      parts.summary
        ? html`<span part="note-summary" class="note-summary"
            >${parts.summary}</span
          >`
        : nothing
    }
  </div>`;
}
