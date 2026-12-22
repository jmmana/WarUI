import { nothing, html, type TemplateResult } from 'lit';
import type { WarTextAreaSaveRetryDetail } from './text-area-event-types.js';
import { normalizeAutosaveInterval } from './text-area-collaboration-helpers.js';
import { getNow } from './text-area-host-utilities.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import { formatSaveStateLabel, getSaveState } from './text-area-drafts.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render draft banner for the text area. @exception default-path */
export function renderDraftBanner(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (host.draftBannerState === 'none') return nothing;
  const isConflict = host.draftBannerState === 'conflict';
  const timeStr = new Intl.DateTimeFormat(getLocale(host), {
    hour: 'numeric',
    minute: '2-digit',
  }).format(
    new Date(
      host.draftConflictRecord?.updatedAt ??
        host.internalSavedAt ??
        getNow(host),
    ),
  );
  return html`<div part="draft-bar" class="draft-bar" role="status">
    <span>
      ${
        isConflict
          ? getMessage(host, 'textAreaDraftConflictBanner')
          : getMessage(host, 'textAreaDraftRestoredBanner', { time: timeStr })
      }
    </span>
    <span class="draft-bar-actions">
      ${
        isConflict
          ? html`<button
              type="button"
              part="draft-restore"
              class="tool-btn"
              @click=${() => void host.restoreDraft()}
            >
              ${getMessage(host, 'textAreaDraftRestoreButton')}
            </button>`
          : nothing
      }
      <button
        type="button"
        part="draft-clear"
        class="tool-btn"
        @click=${() => void host.clearDraft()}
      >
        ${getMessage(host, 'textAreaDraftClearButton')}
      </button>
    </span>
  </div>`;
}

/** Render save indicator for the text area. */
export function renderSaveIndicator(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  const state = getSaveState(host);
  if (state === 'idle') return nothing;
  const label = formatSaveStateLabel(host);
  return html`<span
    part="save-indicator"
    class=${`save-indicator state-${state}`}
    role="status"
    aria-live="polite"
  >
    <span>${label}</span>
    ${
      state === 'error'
        ? html`<button
            type="button"
            part="save-retry"
            class="tool-btn"
            @click=${() => {
              host.emit<WarTextAreaSaveRetryDetail>('text-area-save-retry', {
                value: host.value,
              });
              if (normalizeAutosaveInterval(host.autosave)) {
                void host.saveDraft();
              }
            }}
          >
            ${getMessage(host, 'textAreaSaveRetry')}
          </button>`
        : nothing
    }
  </span>`;
}
