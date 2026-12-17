import {
  parseBioSegments,
  normalizeLanguageItems,
} from './text-area-patterns-helpers.js';
import type {
  WarTextAreaInlineSaveDetail,
  WarTextAreaInlineCancelDetail,
} from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import { syncFormValue, syncHostFlags } from './text-area-form-integration.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Returns detected `http(s)` / `www.` links in the current text (useful in bio mode). */
export function getDetectedLinks(host: WarTextAreaHost): readonly string[] {
  return parseBioSegments(host.value)
    .filter((seg) => seg.kind === 'link' && Boolean(seg.href))
    .map((seg) => seg.href!);
}

/** Switches `pattern="inline"` into active editing mode. */
export function handleEnterInlineEdit(host: WarTextAreaHost): boolean {
  if (host.isEffectivelyDisabled || host.readOnly) return false;
  if (host.editing) return true;
  host.inlineOriginalValue = host.value;
  host.isInlinePendingFocusTextarea = true;
  host.editing = true;
  host.announce(getMessage(host, 'textAreaInlineEditingAnnounce'));
  return true;
}

/** Validates and saves the current value in `pattern="inline"` mode. */
export function handleSaveInlineEdit(
  host: WarTextAreaHost,
  returnFocusToDisplay = true,
): boolean {
  if (!host.editing) return false;
  if (!host.reportValidity()) {
    return false;
  }
  const previousValue = host.inlineOriginalValue;
  host.editing = false;
  host.inlineOriginalValue = host.value;
  host.emit<WarTextAreaInlineSaveDetail>('text-area-inline-save', {
    value: host.value,
    previousValue,
  });
  host.announce(getMessage(host, 'textAreaInlineSavedAnnounce'));
  if (returnFocusToDisplay) {
    void host.updateComplete.then(() => {
      host.shadowRoot
        ?.querySelector<HTMLElement>('[part="inline-display"]')
        ?.focus();
    });
  }
  return true;
}

/** Cancels editing in `pattern="inline"` mode and restores the pre-edit value. */
export function handleCancelInlineEdit(
  host: WarTextAreaHost,
  returnFocusToDisplay = true,
): void {
  const original = host.inlineOriginalValue;
  host.reported = false;
  host.pendingInternalValue = original;
  host.value = original;
  host.committedValue = original;
  const ta = host.textareaElement;
  if (ta) ta.value = original;
  syncFormValue(host);
  syncHostFlags(host);
  host.editing = false;
  host.emit<WarTextAreaInlineCancelDetail>('text-area-inline-cancel', {
    value: original,
  });
  host.announce(getMessage(host, 'textAreaInlineCanceledAnnounce'));
  if (returnFocusToDisplay) {
    void host.updateComplete.then(() => {
      host.shadowRoot
        ?.querySelector<HTMLElement>('[part="inline-display"]')
        ?.focus();
    });
  }
}

/** Returns the structured payload for form `submitAs="json"` or host inspection. */
export function getStructuredValue(host: WarTextAreaHost): unknown {
  if (host.pattern === 'review') return host.getReviewValue();
  if (normalizeLanguageItems(host.languages).length > 0) {
    return host.getTranslations();
  }
  if (host.pattern === 'note' || Boolean(host.deriveTitle)) {
    return host.getNoteParts();
  }
  return { value: host.value };
}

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
