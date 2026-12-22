import { type WarTextAreaPreviewMode } from './text-area-patterns-helpers.js';
import type { WarTextAreaPreviewChangeDetail } from './text-area-feature-event-types.js';
import { applySelectionToElement } from './text-area-selection.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Switches between `'write'` and `'preview'` tabs in comment preview mode. */
export function setPreviewMode(
  host: WarTextAreaHost,
  mode: WarTextAreaPreviewMode,
): void {
  if (host.previewMode === mode) return;
  if (mode === 'preview') {
    const ta = host.textareaElement;
    if (ta) {
      host.savedSelection = {
        start: ta.selectionStart,
        end: ta.selectionEnd,
      };
      host.selectionStart = ta.selectionStart;
      host.selectionEnd = ta.selectionEnd;
    }
    host.previewMode = 'preview';
  } else {
    host.previewMode = 'write';
    void host.updateComplete.then(() => {
      const ta = host.textareaElement;
      if (ta && !host.isEffectivelyDisabled) {
        ta.focus();
        const start = host.selectionStart ?? host.value.length;
        const end = host.selectionEnd ?? start;
        applySelectionToElement(host, start, end);
      }
    });
  }
  host.emit<WarTextAreaPreviewChangeDetail>('text-area-preview-change', {
    mode: host.previewMode,
  });
}

/** Toggles between `'write'` and `'preview'` tabs. */
export function togglePreview(host: WarTextAreaHost): WarTextAreaPreviewMode {
  const next: WarTextAreaPreviewMode =
    host.previewMode === 'write' ? 'preview' : 'write';
  host.setPreviewMode(next);
  return next;
}
export { syncCommentPreviewDom, syncPatternChangeNotifications, renderCommentTabs, renderCommentPreview } from './text-area-patterns-comment-view.js';
