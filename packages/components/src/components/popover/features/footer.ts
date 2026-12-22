/** Action, confirm and tour step buttons. Loaded once `actions`, `variant` or `steps` is set. */
import { html, nothing } from 'lit';
import type { PopoverHost } from '../popover-host.js';
import { closeWithAnswer, handleFooterAction } from '../popover-choices.js';

function renderConfirmButtons(host: PopoverHost): unknown {
  return html`<button
      type="button"
      data-cancel
      @click=${() => closeWithAnswer(host, 'cancel')}
    >
      ${host.text('popoverCancel')}
    </button>
    <button
      type="button"
      data-confirm
      data-severity-action=${host.severity === 'danger' ? 'danger' : 'primary'}
      @click=${() => closeWithAnswer(host, 'confirm')}
    >
      ${host.text('popoverConfirm')}
    </button>`;
}

function renderStepControls(host: PopoverHost): unknown {
  const steps = host.steps!;
  const last = host.stepIndex >= steps.length - 1;
  return html`<span part="step">
      ${host.text('popoverStep', {
        current: host.format.number(host.stepIndex + 1),
        total: host.format.number(steps.length),
      })}
    </span>
    <button
      type="button"
      data-back
      ?disabled=${host.stepIndex === 0}
      @click=${() => host.goTo(host.stepIndex - 1)}
    >
      ${host.text('popoverBack')}
    </button>
    <button
      type="button"
      data-next
      @click=${() =>
        last ? void host.hide('action') : host.goTo(host.stepIndex + 1)}
    >
      ${host.text(last ? 'popoverDone' : 'popoverNext')}
    </button>`;
}

/** Buttons of the actions list. */
function renderActions(host: PopoverHost): unknown[] {
  return (host.actions ?? []).map(
    (action) =>
      html`<button
        type="button"
        data-severity-action=${action.severity ?? nothing}
        @click=${() => handleFooterAction(host, action)}
      >
        ${action.label}
      </button>`,
  );
}

/** Renders the footer buttons. */
export function render(host: PopoverHost): unknown[] {
  const buttons = renderActions(host);
  if (host.variant === 'confirm') buttons.push(renderConfirmButtons(host));
  if (host.steps) buttons.push(renderStepControls(host));
  return buttons;
}
