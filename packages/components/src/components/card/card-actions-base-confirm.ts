import type { CardAction, CardActionSource } from './card-actions-types.js';
import { CardActionsActivationBase } from './card-actions-base-activation.js';

/** Opens, closes and drives the confirmation dialog of an action. */
export abstract class CardActionsConfirmBase extends CardActionsActivationBase {
  abstract closePopup(restoreFocus: boolean): void;
  protected abstract part<T extends Element>(selector: string): T | null;
  protected abstract trigger(id: string): HTMLElement | null;

  // ---- confirmation ----

  protected openConfirm(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
  ): void {
    this.closePopup(false);
    if (this.confirming) this.closeConfirm('replace');
    this.confirming = { action, parent, source };
    this.deps.emit('action-confirm-change', { id: action.id, open: true });
    const delay = Math.floor(Number(this.host.confirmTimeout));
    if (delay > 0)
      this.confirmTimer = setTimeout(() => this.closeConfirm('cancel'), delay);
    this.host.requestUpdate();
    void this.host.updateComplete.then(() =>
      this.part<HTMLElement>('[part~="confirm-cancel"]')?.focus(),
    );
  }

  protected closeConfirm(how: 'accept' | 'cancel' | 'replace'): void {
    const current = this.confirming;
    if (!current) return;
    clearTimeout(this.confirmTimer);
    this.confirmTimer = undefined;
    const inside =
      this.host.shadowRoot?.activeElement?.closest('[part~="confirm"]');
    this.confirming = undefined;
    this.deps.emit('action-confirm-change', {
      id: current.action.id,
      open: false,
    });
    this.host.requestUpdate();
    if (how !== 'replace' && inside)
      void this.host.updateComplete.then(() =>
        this.trigger(current.action.id)?.focus(),
      );
    if (how === 'accept')
      this.activate(current.action, current.parent, current.source, true);
  }

  protected onConfirmKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeConfirm('cancel');
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="confirm"] button',
      ) ?? []),
    ];
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = this.host.shadowRoot?.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  }
}
