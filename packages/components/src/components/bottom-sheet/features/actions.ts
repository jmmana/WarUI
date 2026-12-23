/**
 * BottomSheet built-in footer actions, presets, pending/error states and unsaved-changes guard.
 * Roadmap IDs: BSHT-A06-F01, BSHT-A06-F02, BSHT-A06-F03, BSHT-A06-F04.
 */
import { css, html, nothing } from 'lit';
import type {
  WarBottomSheet,
  WarBottomSheetAction,
  WarBottomSheetActionDetail,
  WarBottomSheetLifecycleDetail,
} from '../war-bottom-sheet.js';
import type { BottomSheetInternals } from './internals.js';

const internal = (host: WarBottomSheet) =>
  host as unknown as BottomSheetInternals;

export const styles = css`
  footer button,
  .state button {
    min-block-size: 44px;
    padding-inline: 1rem;
    border: 1px solid var(--war-color-border-subtle, currentColor);
    border-radius: 0.5rem;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  footer button.primary {
    background: var(--war-sheet-accent, var(--war-color-on-surface));
    color: var(--war-color-surface);
    font-weight: 600;
  }
  footer button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .state {
    flex: none;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
  }
`;

function onAction(host: WarBottomSheet, action: WarBottomSheetAction): void {
  const self = internal(host);
  if (action.disabled || host.pending || self.expired) return;
  if (action.form) {
    const form = host.ownerDocument.getElementById(action.form);
    (form as HTMLFormElement | null)?.requestSubmit();
  }
  self.emit<WarBottomSheetActionDetail>('action', { id: action.id });
}

/** Renders the unsaved-changes discard/keep confirmation alertdialog banner. */
function renderDiscardConfirm(host: WarBottomSheet, self: BottomSheetInternals) {
  return (
    self.confirming
      ? html`<div class="state" role="alertdialog" aria-label=${self.getText('bottomSheetConfirmName')}>
          <span>${self.getText('bottomSheetDiscard')}</span>
          <button
            type="button"
            data-discard
            @click=${() => {
              const reason = self.confirming!;
              self.confirming = null;
              host.dirty = false;
              void self.handleValue(false, reason, 'user');
            }}
          >
            ${self.getText('bottomSheetDiscardConfirm')}
          </button>
          <button
            type="button"
            data-keep
            @click=${() => {
              self.confirming = null;
              self.requestUpdate();
            }}
          >
            ${self.getText('bottomSheetDiscardKeep')}
          </button>
        </div>`
      : nothing
  );
}

/** Renders pending, error retry, and unsaved-changes confirmation banners. */
function renderActionStatus(host: WarBottomSheet, self: BottomSheetInternals) {
  return html`${
    host.pending
      ? html`<div class="state" role="status">
          ${self.getText('bottomSheetPending')}
        </div>`
      : nothing
  }${
    host.error
      ? html`<div class="state" role="alert">
          <span>${host.error}</span>
          <button
            type="button"
            @click=${() =>
              self.emit<WarBottomSheetLifecycleDetail>('retry', {
                reason: 'retry',
              })}
          >
            ${self.getText('bottomSheetRetry')}
          </button>
        </div>`
      : nothing
  }${
    renderDiscardConfirm(host, self)
  }`;
}

/** Renders the value. */
export function render(
  host: WarBottomSheet,
  where: 'actions' | 'status',
  presetActions: WarBottomSheetAction[] = [],
) {
  const self = internal(host);
  if (where === 'actions') {
    const actions = host.actions.length ? host.actions : presetActions;
    const ordered = [...actions].sort(
      (a, b) => Number(!!a.primary) - Number(!!b.primary),
    );
    return ordered.map(
      (action) =>
        html`<button
          type="button"
          class=${action.primary ? 'primary' : ''}
          data-action=${action.id}
          ?disabled=${action.disabled || host.pending || self.expired}
          @click=${() => onAction(host, action)}
        >
          ${host.actions.length ? action.label : self.getText(action.id === 'cancel' ? 'bottomSheetCancel' : 'bottomSheetConfirm')}
        </button>`,
    );
  }
  return renderActionStatus(host, self);
}
