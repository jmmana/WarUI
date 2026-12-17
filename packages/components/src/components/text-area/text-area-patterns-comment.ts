import {
  type WarTextAreaPreviewMode,
  sanitizePreviewContent,
  renderSafeMarkdownPreview,
  analyzeSmsText,
} from './text-area-patterns-helpers.js';
import type {
  WarTextAreaPreviewChangeDetail,
  WarTextAreaSmsChangeDetail,
  WarTextAreaNoteChangeDetail,
  WarTextAreaReviewChangeDetail,
} from './text-area-feature-event-types.js';
import { type PropertyValues, nothing, html, type TemplateResult } from 'lit';
import { handleCaptureBoundaryError } from './text-area-reliability.js';
import { getMessage } from './text-area-i18n-messages.js';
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

/** Sync comment preview dom for the text area. */
export function syncCommentPreviewDom(
  host: WarTextAreaHost,
  isCommentPreview: boolean,
): void {
  const previewEl = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="comment-preview"]',
  );
  if (!previewEl || !isCommentPreview || host.previewMode !== 'preview') {
    host.lastPreviewRenderKey = '';
    return;
  }
  const renderKey = `${host.value}|${typeof host.preview}`;
  if (renderKey === host.lastPreviewRenderKey) return;
  host.lastPreviewRenderKey = renderKey;
  const doc = host.ownerDocument;
  if (!host.value.trim()) {
    const empty = doc.createElement('p');
    empty.className = 'option-meta';
    empty.textContent = getMessage(host, 'textAreaPreviewEmpty');
    host.lastGoodPreviewNode = empty;
    previewEl.replaceChildren(empty);
    return;
  }
  if (typeof host.preview === 'function') {
    try {
      const hostOutput = host.preview(host.value);
      const safeNode = sanitizePreviewContent(hostOutput, doc);
      host.lastGoodPreviewNode = safeNode.cloneNode(true);
      previewEl.replaceChildren(safeNode);
    } catch (err) {
      handleCaptureBoundaryError(host, 'preview', err);
      if (host.lastGoodPreviewNode) {
        previewEl.replaceChildren(host.lastGoodPreviewNode.cloneNode(true));
      }
    }
    return;
  }
  const fallbackNode = renderSafeMarkdownPreview(host.value, doc);
  host.lastGoodPreviewNode = fallbackNode.cloneNode(true);
  previewEl.replaceChildren(fallbackNode);
}

/** Sync pattern change notifications for the text area. */
export function syncPatternChangeNotifications( host: WarTextAreaHost, changed: PropertyValues, ): void {
  if (host.pattern === 'sms') {
    const analysis = analyzeSmsText(host.value, host.smsRules);
    const key = `${analysis.encoding}:${analysis.segments}:${analysis.remaining}`;
    if (key !== host.lastSmsKey) {
      const prevEncoding = host.lastSmsKey.split(':')[0]; host.lastSmsKey = key;
      if (
        prevEncoding === 'gsm7' &&
        analysis.encoding === 'ucs2' &&
        analysis.encodingSwitched
      ) { host.announce( getMessage(host, 'textAreaSmsEncodingWarning', {
            limit: analysis.singleLimit,
          }),
        );
      } host.emit<WarTextAreaSmsChangeDetail>('text-area-sms-change', {
        analysis,
      });
    }
  }

  if (host.pattern === 'note' || Boolean(host.deriveTitle)) {
    const parts = host.getNoteParts();
    const key = `${parts.title}\0${parts.summary}`;
    if (key !== host.lastNoteKey) { host.lastNoteKey = key; host.emit<WarTextAreaNoteChangeDetail>('text-area-note-change', parts);
    }
  }

  if ( host.pattern === 'review' &&
    (changed.has('value') ||
      changed.has('rating') ||
      changed.has('selectedTags') ||
      changed.has('pattern'))
  ) {
    const review = host.getReviewValue();
    const key = `${review.rating}|${review.tags.join(',')}|${review.text}`;
    if (key !== host.lastReviewKey) { host.lastReviewKey = key; host.emit<WarTextAreaReviewChangeDetail>(
        'text-area-review-change',
        review,
      );
    }
  }
}

/** Switches between the write and preview tabs with the arrow keys. */
function handleCommentTabKeyDown(host: WarTextAreaHost, e: KeyboardEvent): void {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  const next = host.togglePreview();
  void host.updateComplete.then(() => {
    const id =
      next === 'write' ? host.commentWriteTabId : host.commentPreviewTabId;
    host.shadowRoot?.getElementById(id)?.focus();
  });
}

/** Render comment tabs for the text area. */
export function renderCommentTabs(
  host: WarTextAreaHost,
  isCommentPreview: boolean,
): typeof nothing | TemplateResult<1> {
  if (!isCommentPreview) return nothing;
  return html`<div
    part="pattern-tabs"
    class="pattern-tabs"
    role="tablist"
    aria-label=${getMessage(host, 'textAreaPreviewRegion')}
    @keydown=${(e: KeyboardEvent) => handleCommentTabKeyDown(host, e)}
  >
    <div class="tab-strip">
      <button
        type="button"
        id=${host.commentWriteTabId}
        role="tab"
        class="pattern-tab"
        aria-selected=${host.previewMode === 'write' ? 'true' : 'false'}
        tabindex=${host.previewMode === 'write' ? '0' : '-1'}
        @click=${() => host.setPreviewMode('write')}
      >
        ${getMessage(host, 'textAreaTabWrite')}
      </button>
      <button
        type="button"
        id=${host.commentPreviewTabId}
        role="tab"
        class="pattern-tab"
        aria-selected=${host.previewMode === 'preview' ? 'true' : 'false'}
        aria-controls=${host.commentPreviewId}
        tabindex=${host.previewMode === 'preview' ? '0' : '-1'}
        @click=${() => host.setPreviewMode('preview')}
      >
        ${getMessage(host, 'textAreaTabPreview')}
      </button>
    </div>
  </div>`;
}

/** Render comment preview for the text area. */
export function renderCommentPreview(
  host: WarTextAreaHost,
  isCommentPreview: boolean,
): typeof nothing | TemplateResult<1> {
  if (!isCommentPreview || host.previewMode !== 'preview') return nothing;
  return html`<div
    part="comment-preview"
    id=${host.commentPreviewId}
    class="comment-preview"
    role="tabpanel"
    aria-labelledby=${host.commentPreviewTabId}
    tabindex="0"
  ></div>`;
}
