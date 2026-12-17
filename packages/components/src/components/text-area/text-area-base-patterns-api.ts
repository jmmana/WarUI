import { setPreviewMode, togglePreview } from './text-area-patterns-comment.js';
import type { WarTextAreaPreviewMode, WarTextAreaReviewValue, WarTextAreaNoteParts, WarTextAreaDebugState } from './text-area-patterns-helpers.js';
import { getTextAreaHost } from './text-area-host.js';
import { handleInsertSignature, getEmailBody, getReviewValue, getNoteParts } from './text-area-patterns-email-review.js';
import { getTranslations, setTranslations, handleSelectLanguage } from './text-area-patterns-language.js';
import { getDetectedLinks, handleEnterInlineEdit, handleSaveInlineEdit, handleCancelInlineEdit, getStructuredValue } from './text-area-patterns-inline.js';
import { getState } from './text-area-diagnostics.js';
import { TextAreaBaseCollabApi } from './text-area-base-collab-api.js';

/** Public preview, email, review, note, translation and inline-edit methods of the text area. */
export abstract class TextAreaBasePatternsApi extends TextAreaBaseCollabApi {
  /** Switches between `'write'` and `'preview'` tabs in comment preview mode. */
  setPreviewMode(mode: WarTextAreaPreviewMode): void {
    return setPreviewMode(getTextAreaHost(this), mode);
  }

  /** Toggles between `'write'` and `'preview'` tabs. */
  togglePreview(): WarTextAreaPreviewMode {
    return togglePreview(getTextAreaHost(this));
  }

  /** Inserts an email signature block without duplicating an existing signature. */
  insertSignature(sig = getTextAreaHost(this).signature): boolean {
    const host = getTextAreaHost(this);
    return handleInsertSignature(getTextAreaHost(this), sig);
  }

  /** Returns the composed email body including quoted reply text when active. */
  getEmailBody(): string {
    return getEmailBody(getTextAreaHost(this));
  }

  /** Returns the combined review structure (`{ rating, tags, text, complete }`). */
  getReviewValue(): WarTextAreaReviewValue {
    return getReviewValue(getTextAreaHost(this));
  }

  /** Derives note title, summary, and full body according to `deriveTitle` rules. */
  getNoteParts(): WarTextAreaNoteParts {
    return getNoteParts(getTextAreaHost(this));
  }

  /** Returns a map of all configured language codes to their current translated text. */
  getTranslations(): Record<string, string> {
    return getTranslations(getTextAreaHost(this));
  }

  /** Replaces the multi-language translation map and updates the active language text. */
  setTranslations(map: Record<string, string>): void {
    return setTranslations(getTextAreaHost(this), map);
  }

  /** Switches the active language tab in multi-language mode. */
  selectLanguage(code: string): boolean {
    return handleSelectLanguage(getTextAreaHost(this), code);
  }

  /** Returns detected `http(s)` / `www.` links in the current text (useful in bio mode). */
  getDetectedLinks(): readonly string[] {
    return getDetectedLinks(getTextAreaHost(this));
  }

  /** Switches `pattern="inline"` into active editing mode. */
  enterInlineEdit(): boolean {
    return handleEnterInlineEdit(getTextAreaHost(this));
  }

  /** Validates and saves the current value in `pattern="inline"` mode. */
  saveInlineEdit(returnFocusToDisplay = true): boolean {
    return handleSaveInlineEdit(getTextAreaHost(this), returnFocusToDisplay);
  }

  /** Cancels editing in `pattern="inline"` mode and restores the pre-edit value. */
  cancelInlineEdit(returnFocusToDisplay = true): void {
    return handleCancelInlineEdit(getTextAreaHost(this), returnFocusToDisplay);
  }

  /** Returns the structured payload for form `submitAs="json"` or host inspection. */
  getStructuredValue(): unknown {
    return getStructuredValue(getTextAreaHost(this));
  }

  /** Returns a full debug/testing snapshot of the current control state. */
  getState(): WarTextAreaDebugState {
    return getState(getTextAreaHost(this));
  }
}
