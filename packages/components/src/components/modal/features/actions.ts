/**
 * Modal built-in action buttons, tooltips, shortcuts, async loader, templates,
 * keyboard help, text alternative and empty/invalid states.
 * Roadmap IDs: MODA-A03-F12, MODA-A04-F04, MODA-A04-F12, MODA-A05-F06, MODA-A06-F03,
 * MODA-A06-F04, MODA-A07-F02, MODA-A07-F06, MODA-A07-F07, MODA-A07-F08, MODA-A11-F07, MODA-A11-F08.
 */
import { html, nothing } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export async function load(host: WarModal): Promise<void> {
  const self = internal(host);
  if (!host.loader || self.loaded) return;
  const slot = { value: undefined as unknown };
  self.loaded = slot;
  host.loading = true;
  try {
    slot.value = await host.loader();
  } catch (error) {
    self.loaded = undefined;
    self.fail(error);
  } finally {
    host.loading = false;
    self.requestUpdate();
  }
}

export function runShortcut(host: WarModal, event: KeyboardEvent): boolean {
  const combo = [
    event.ctrlKey || event.metaKey ? 'ctrl' : '',
    event.altKey ? 'alt' : '',
    event.shiftKey ? 'shift' : '',
    event.key.toLowerCase(),
  ]
    .filter(Boolean)
    .join('+');
  const value = host.shortcuts[combo];
  if (!value) return false;
  event.preventDefault();
  event.stopPropagation();
  internal(host).activate(value);
  return true;
}

export function render(host: WarModal, where: 'buttons' | 'body-extras') {
  const self = internal(host);
  if (where === 'body-extras') {
    return html`${host.template ? host.template(host.data) : nothing}${
      self.loaded?.value ?? nothing
    }${
      host.textAlternative
        ? html`<p part="alternative">${host.textAlternative}</p>`
        : nothing
    }${host.showKeys ? html`<p part="keys">${self.text('keys')}</p>` : nothing}`;
  }
  return html`${host.buttons.map(
    (button, index) =>
      html`<button
        type="button"
        part="button"
        data-value=${button.value}
        data-variant=${button.variant ?? 'secondary'}
        ?data-default=${button.value === host.defaultAction}
        ?disabled=${
          button.disabled ||
          host.busy ||
          host.loading ||
          (button.variant === 'danger' && !self.confirmed())
        }
        aria-posinset=${index + 1}
        aria-setsize=${host.buttons.length}
        aria-describedby=${button.hint ? `tip-${index}` : nothing}
        @click=${() => self.activate(button.value)}
        @focus=${() => self.showTip(button.hint ? button.value : '')}
        @pointerenter=${() => self.showTip(button.hint ? button.value : '')}
        @blur=${() => self.showTip('')}
      >
        ${button.label}
      </button>`,
  )}${host.buttons.map((button, index) =>
    button.hint
      ? html`<span
          class="hint"
          role="tooltip"
          part="tooltip"
          id="tip-${index}"
          ?hidden=${self.tip !== button.value}
          >${button.hint}</span
        >`
      : nothing,
  )}`;
}
