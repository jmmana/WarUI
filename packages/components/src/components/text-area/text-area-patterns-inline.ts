import { parseBioSegments, normalizeLanguageItems } from './text-area-patterns-helpers.js';
import type { WarTextAreaInlineSaveDetail, WarTextAreaInlineCancelDetail } from './text-area-feature-event-types.js';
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
export { renderBioPreview, renderInlineDisplay, renderInlineActions } from './text-area-patterns-inline-view.js';
