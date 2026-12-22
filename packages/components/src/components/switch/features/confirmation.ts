/** Asks before a user change: the confirm handler or the inline prompt. */
import { css, html, nothing } from 'lit';
import type { SwitchHost } from '../switch-host.js';
import { getSwitchInternals } from '../switch-internals.js';
import type { SwitchModel } from '../switch-state.js';
import type { WarSwitchCause } from '../switch-types.js';

export const styles = css`
      [part='prompt'] {
        display: flex;
        gap: var(--war-space-sm);
        align-items: center;
        margin-block-start: var(--war-space-xs);
      }
`;

/** Ask the confirm handler and settle the change with its answer. */
async function handleConfirmAnswer(
  host: SwitchHost,
  info: ReturnType<SwitchHost['detail']>,
  next: SwitchModel,
  cause: WarSwitchCause,
): Promise<void> {
  const internals = getSwitchInternals(host);
  internals.busy = true;
  let isAccepted = false;
  try {
    isAccepted = (await host.confirmHandler?.(info)) === true;
  } catch (error) {
    host.fail('confirmHandler', error);
    isAccepted = false;
  }
  internals.busy = false;
  host.settle(isAccepted, next, cause);
}

/** Reports the request, then asks the handler or shows the prompt. */
export async function handleConfirmationRequest(host: SwitchHost, next: SwitchModel, cause: WarSwitchCause): Promise<void> {
  const info = host.detail(next, cause);
  const requested = {
    checked: next.checked,
    indeterminate: next.indeterminate,
  };
  host.emit('confirm', { status: 'requested', ...requested });
  if (host.confirmHandler) {
    await handleConfirmAnswer(host, info, next, cause);
    return;
  }
  host.pending = { ...next, cause };
  await host.updateComplete;
  host.shadowRoot?.querySelector<HTMLElement>('[part="cancel"]')?.focus();
}

/** Renders the confirmation prompt while a change is pending. */
export function render(host: SwitchHost) {
  return host.pending
        ? html`<div
            part="prompt"
            role="alertdialog"
            aria-labelledby="prompt-text"
            @keydown=${host.onPromptKey}
          >
            <span id="prompt-text"
              >${host.confirmMessage || host.msg('switchConfirm')}</span
            >
            <button
              type="button"
              part="confirm"
              @click=${() => host.answer(true)}
            >
              ${host.msg('switchConfirmYes')}
            </button>
            <button
              type="button"
              part="cancel"
              @click=${() => host.answer(false)}
            >
              ${host.msg('switchConfirmNo')}
            </button>
          </div>`
        : nothing;
}
