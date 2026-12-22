import { parseBioSegments } from './text-area-patterns-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render bio preview for the text area. */
export function renderBioPreview(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (host.pattern !== 'bio') return nothing;
  const segments = parseBioSegments(host.value);
  return html`<div
    part="bio-preview"
    id=${host.bioPreviewId}
    class="bio-preview"
    role="region"
    aria-label=${getMessage(host, 'textAreaBioPreviewLabel')}
  >
    <p class="bio-preview-body">
      ${
        segments.length === 0
          ? html`<span class="option-meta"
              >${getMessage(host, 'textAreaBioPreviewEmpty')}</span
            >`
          : segments.map((seg) =>
              seg.kind === 'link' && seg.href
                ? html`<a
                    class="bio-link"
                    href=${seg.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    >${seg.text}</a
                  >`
                : seg.kind === 'mention' || seg.kind === 'hashtag'
                  ? html`<span class="bio-token">${seg.text}</span>`
                  : seg.text,
            )
      }
    </p>
  </div>`;
}

/** Render inline display for the text area. */
export function renderInlineDisplay(
  host: WarTextAreaHost,
  isInlineDisplay: boolean,
): typeof nothing | TemplateResult<1> {
  if (!isInlineDisplay) return nothing;
  const hasValue = host.value.length > 0;
  const displayLabel = hasValue
    ? host.value
    : host.emptyText ||
      host.placeholder ||
      getMessage(host, 'textAreaInlineEmpty');
  const ariaLabel = hasValue
    ? getMessage(host, 'textAreaInlineEditAria', { text: host.value })
    : getMessage(host, 'textAreaInlineEmpty');
  return html`<button
    type="button"
    part="inline-display"
    class=${`inline-display ${hasValue ? '' : 'is-empty'}`}
    aria-label=${ariaLabel}
    aria-disabled=${host.isEffectivelyDisabled || host.readOnly ? 'true' : 'false'}
    @click=${() => host.enterInlineEdit()}
  >
    ${displayLabel}
  </button>`;
}

/** Render inline actions for the text area. */
export function renderInlineActions(
  host: WarTextAreaHost,
  isInlineEdit: boolean,
): typeof nothing | TemplateResult<1> {
  if (!isInlineEdit) return nothing;
  return html`<div class="inline-actions">
    <button
      type="button"
      part="inline-cancel"
      class="tool-btn"
      @click=${() => host.cancelInlineEdit()}
    >
      ${getMessage(host, 'textAreaInlineCancel')}
    </button>
    <button
      type="button"
      part="inline-save"
      class="action-btn is-primary"
      @click=${() => host.saveInlineEdit()}
    >
      ${getMessage(host, 'textAreaInlineSave')}
    </button>
  </div>`;
}
