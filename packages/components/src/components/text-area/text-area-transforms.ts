import type { WarTextAreaTransformDetail } from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import { getActiveSelectionRange } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Invokes the host-supplied transform/translate hook and opens a preview with undo support. */
export async function handleRunTransform(
  host: WarTextAreaHost,
  options?: {
    action?: string;
    targetLanguage?: string;
  },
): Promise<boolean> {
  if (!host.transform || host.disabled || host.readOnly) return false;
  const reqId = ++host.transformRequestId;
  const range = getActiveSelectionRange(host);
  host.isTransformLoading = true;
  host.transformError = '';
  host.transformPreview = undefined;

  try {
    const result = await host.transform({
      text: host.value,
      selectionStart: range.start,
      selectionEnd: range.end,
      selectedText: host.value.slice(range.start, range.end),
      action: options?.action,
      targetLanguage: options?.targetLanguage,
    });
    if (reqId !== host.transformRequestId) return false;
    const normalized = typeof result === 'string' ? { text: result } : result;
    host.isTransformLoading = false;
    host.transformPreview = {
      action: options?.action,
      originalText: host.value,
      text: normalized.text,
      summary: normalized.summary,
      language: normalized.language,
    };
    host.emit<WarTextAreaTransformDetail>('text-area-transform', {
      action: options?.action,
      originalText: host.value,
      transformedText: normalized.text,
      applied: false,
    });
    return true;
  } catch (err) {
    if (reqId !== host.transformRequestId) return false;
    applyTransformError(err, host, options);
    return false;
  }
}

/** Stores and announces a failed transform. */
function applyTransformError(err: unknown, host: WarTextAreaHost, options: { action?: string; targetLanguage?: string; } | undefined) {
  const msg = err instanceof Error && err.message
    ? err.message
    : getMessage(host, 'textAreaTransformError');
  host.isTransformLoading = false;
  host.transformError = msg;
  host.announce(msg);
  host.emit<WarTextAreaTransformDetail>('text-area-transform', {
    action: options?.action,
    originalText: host.value,
    applied: false,
    error: msg,
  });
}

/** Applies the active transform preview text and supports undo via `undo()`. */
export function applyTransformPreview(host: WarTextAreaHost): boolean {
  if (!host.transformPreview || host.disabled || host.readOnly) return false;
  const preview = host.transformPreview;
  host.transformPreview = undefined;
  host.transformError = '';
  host.canUndoTransform = true;
  applyEditedValue(
    host,
    preview.text,
    preview.text.length,
    preview.text.length,
    'programmatic',
    { groupKind: 'discrete' },
  );
  host.announce(getMessage(host, 'textAreaTransformApplied'));
  host.emit<WarTextAreaTransformDetail>('text-area-transform', {
    action: preview.action,
    originalText: preview.originalText,
    transformedText: preview.text,
    applied: true,
  });
  return true;
}

/** Discards the active transform preview without altering text. */
export function handleDiscardTransformPreview(host: WarTextAreaHost): void {
  host.transformRequestId += 1;
  host.isTransformLoading = false;
  host.transformPreview = undefined;
  host.transformError = '';
}

/** Render transform preview for the text area. @exception default-path */
export function renderTransformPreview( host: WarTextAreaHost, ): typeof nothing | TemplateResult<1> {
  if (
    !host.isTransformLoading &&
    !host.transformPreview &&
    !host.transformError
  ) {
    return nothing;
  }
  return html`<div
      part="transform-preview"
      class="panel-section"
      role="region"
      aria-label=${getMessage(host, 'textAreaTransformPreviewTitle')}
    >
      ${ renderTransformApply(host)}
    </div>`;
}

/** Render the transform apply section. */
function renderTransformApply(host: WarTextAreaHost): TemplateResult<1> | typeof nothing {
  return host.isTransformLoading ? html`<span class="message message-busy">
          <span class="busy-spinner" aria-hidden="true"></span>
          <span>${getMessage(host, 'textAreaTransformLoading')}</span>
        </span>`
        : host.transformError
          ? html`<p class="message message-error" role="alert">
            ${host.transformError}
          </p>`
          : host.transformPreview
            ? html`
              <div class="panel-header">
                <span>
                  ${getMessage(host, 'textAreaTransformPreviewTitle')}
                  ${ host.transformPreview.language
                    ? ` (${host.transformPreview.language})`
                    : ''}
                </span>
                <span class="draft-bar-actions">
                  <button
                    type="button"
                    part="transform-apply"
                    class="tool-btn"
                    @click=${() => host.applyTransformPreview()}
                  >
                    ${getMessage(host, 'textAreaTransformApply')}
                  </button>
                  <button
                    type="button"
                    part="transform-discard"
                    class="tool-btn"
                    @click=${() => host.discardTransformPreview()}
                  >
                    ${getMessage(host, 'textAreaTransformDiscard')}
                  </button>
                </span>
              </div>
              <p class="transform-preview-text">
                ${host.transformPreview.text}
              </p>
            `
            : nothing;
}

