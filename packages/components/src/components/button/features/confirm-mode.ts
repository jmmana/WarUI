/**
 * Confirmation (`confirm-mode`: `two-step` arms on the first click and shows
 * `confirm-text`; `popover` asks with `confirm-message`, `cancel-text`).
 */
import { css, html, nothing } from 'lit';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonBase, getButtonRuntime } from '../button-host.js';
import { emitVeto } from '../button-press.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='confirm'] {
      display: inline-flex;
      gap: var(--war-space-sm);
      align-items: center;
      padding: var(--war-space-sm);
      background: var(--war-color-surface);
      color: var(--war-color-on-surface);
      border: 1px solid currentcolor;
      border-radius: var(--war-radius-sm);
    }
  }
`;

const ARM_TIMERS = new WeakMap<WarButton, ReturnType<typeof setTimeout>>();

/** Disarms a two-step confirmation and reports why. */
export function closeArmedConfirm(
  host: WarButton,
  reason: 'timeout' | 'escape' | 'blur',
): void {
  const runtime = getButtonRuntime(host);
  if (!runtime.armed) return;
  runtime.armed = false;
  clearTimeout(ARM_TIMERS.get(host));
  host.onConfirmDisarm?.(reason);
  host.requestUpdate();
}

/** Arms on the first click of `two-step`; true when the click only armed it. */
export function handleTwoStepClick(host: WarButton): boolean {
  const runtime = getButtonRuntime(host);
  if (host.confirmMode === 'two-step' && !runtime.armed) {
    runtime.armed = true;
    if (host.confirmTimeout > 0)
      ARM_TIMERS.set(
        host,
        setTimeout(() => closeArmedConfirm(host, 'timeout'), host.confirmTimeout),
      );
    host.requestUpdate();
    return true;
  }
  runtime.armed = false;
  clearTimeout(ARM_TIMERS.get(host));
  return false;
}

/** Opens the popover question in `popover` mode; true when it now waits for an answer. */
export function openConfirm(host: WarButton, run: () => void): boolean {
  if (host.confirmMode !== 'popover') return false;
  const runtime = getButtonRuntime(host);
  runtime.asking = true;
  runtime.approved = run;
  host.requestUpdate();
  return true;
}

/** Answers the popover question and returns focus to the button. */
export function closeConfirm(host: WarButton, confirmed: boolean): void {
  const runtime = getButtonRuntime(host);
  if (runtime.asking) {
    runtime.asking = false;
    host.requestUpdate();
    if (confirmed) runtime.approved?.();
    else emitVeto(host, 'cancelled');
  }
  getButtonBase(host)?.focus();
}

/** Renders the popover question while asking. */
export function render(host: WarButton): unknown {
  if (!getButtonRuntime(host).asking) return nothing;
  return html`<span
    part="confirm"
    role="alertdialog"
    aria-label=${host.confirmMessage}
    @keydown=${(event: KeyboardEvent) => {
      if (event.key === 'Escape') closeConfirm(host, false);
    }}
    >${host.confirmMessage}<button
      type="button"
      data-cancel
      @click=${() => closeConfirm(host, false)}
    >
      ${host.cancelText}</button
    ><button type="button" data-accept @click=${() => closeConfirm(host, true)}>
      OK
    </button></span
  >`;
}

/** Loads activation and the label (armed text), and focuses Cancel while asking. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  void loadFeature(host, 'label');
  return {
    updated() {
      if (getButtonRuntime(host).asking)
        host.renderRoot?.querySelector<HTMLElement>('[data-cancel]')?.focus();
    },
    hostDisconnected() {
      clearTimeout(ARM_TIMERS.get(host));
      const runtime = getButtonRuntime(host);
      runtime.armed = runtime.asking = false;
    },
  };
}
