import type { MenuEntry } from './card-actions-types.js';
import { CardActionsConfirmBase } from './card-actions-base-confirm.js';

/** Opens, closes, models and drives the overflow and split menus. */
export class CardActionsMenuBase extends CardActionsConfirmBase {
  // ---- overflow and split menus ----

  protected part<T extends Element>(selector: string): T | null {
    return this.host.shadowRoot?.querySelector<T>(selector) ?? null;
  }

  protected trigger(id: string): HTMLElement | null {
    const own = [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[data-action]',
      ) ?? []),
    ].find((node) => node.getAttribute('data-action') === id);
    return own ?? this.part<HTMLElement>('[part~="action-more"]');
  }

  protected openPopup(owner: string, button: HTMLElement): void {
    this.closePopup(false);
    const host = this.host.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    this.popup = {
      owner,
      left: Math.max(
        0,
        this.deps.rtl() ? host.right - rect.right : rect.left - host.left,
      ),
      bottom: Math.max(0, host.bottom - rect.top),
      trigger: button,
    };
    this.outside = (event: Event): void => {
      if (!event.composedPath().includes(this.host)) this.closePopup(false);
    };
    this.host.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.deps.emit('action-menu-change', { open: true, owner });
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => this.menuButtons()[0]?.focus());
  }

  closePopup(restoreFocus: boolean): void {
    const popup = this.popup;
    if (!popup) return;
    this.popup = undefined;
    if (this.outside)
      this.host.ownerDocument.removeEventListener(
        'pointerdown',
        this.outside,
        true,
      );
    this.outside = undefined;
    this.deps.emit('action-menu-change', { open: false, owner: popup.owner });
    this.host.requestUpdate();
    if (restoreFocus) popup.trigger.focus();
  }

  protected menuModel(): MenuEntry[] {
    const popup = this.popup;
    if (!popup) return [];
    if (popup.owner === '')
      return this.partition().hidden.map((action) => ({ action }));
    const parent = this.list().find((action) => action.id === popup.owner);
    return parent
      ? this.items(parent).map((item) => ({
          action: item,
          parent,
        }))
      : [];
  }

  protected menuButtons(): HTMLElement[] {
    return [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="action-menu-item"]:not(:disabled)',
      ) ?? []),
    ];
  }

  protected onMenuKey(event: KeyboardEvent): void {
    const items = this.menuButtons();
    const index = items.indexOf(
      this.host.shadowRoot?.activeElement as HTMLElement,
    );
    let next: HTMLElement | undefined;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closePopup(true);
        return;
      case 'Tab':
        this.closePopup(false);
        return;
      case 'ArrowDown':
        next = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        next = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        next = items[0];
        break;
      case 'End':
        next = items[items.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    next?.focus();
  }

  protected onMenuClick(event: MouseEvent): void {
    const target = event
      .composedPath()
      .find(
        (node) =>
          node instanceof HTMLElement && node.hasAttribute('data-index'),
      ) as HTMLElement | undefined;
    const entry =
      target && this.menuModel()[Number(target.getAttribute('data-index'))];
    if (!entry || (target as HTMLButtonElement).disabled) return;
    const trigger = this.popup?.trigger;
    this.closePopup(false);
    this.activate(entry.action, entry.parent, 'menu');
    if (!this.confirming)
      void this.host.updateComplete.then(() => trigger?.focus());
  }
}
