import { getEditable, getMatches } from './card-actions-shortcuts.js';
import { CardActionsMenuBase } from './card-actions-base-menu.js';

/** Handles shortcuts, result syncing, toggle reset and disposal. */
export class CardActionsLifecycleBase extends CardActionsMenuBase {
  // ---- keyboard shortcuts ----

  /** Runs the action bound to the pressed key; the card only receives keys while it contains focus. */
  onShortcut(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      this.host.disabled
    )
      return;
    const origin = event.composedPath()[0];
    const modified = event.ctrlKey || event.metaKey || event.altKey;
    if (!modified && getEditable(origin)) return;
    for (const action of this.list()) {
      const shortcut = this.shortcutOf(action);
      if (!shortcut || !getMatches(event, shortcut)) continue;
      event.preventDefault();
      this.activate(action, undefined, 'shortcut');
      return;
    }
  }

  // ---- result ----

  /** Keeps the revert timer and the change event in step with `actionResult`. */
  syncResult(): void {
    const current = this.result();
    const status = current?.status ?? 'none';
    clearTimeout(this.resultTimer);
    this.resultTimer = undefined;
    if (status !== this.lastStatus) {
      this.lastStatus = status;
      this.deps.emit('action-result-change', { status });
      if (current) this.deps.announce(current.message);
    }
    const duration = Math.floor(Number(current?.duration));
    if (current && duration > 0)
      this.resultTimer = setTimeout(() => {
        this.host.actionResult = undefined;
      }, duration);
  }

  /** Forgets toggle overrides when the application replaces the actions. */
  resetToggles(): void {
    this.toggled.clear();
  }

  dispose(): void {
    clearTimeout(this.confirmTimer);
    clearTimeout(this.resultTimer);
    this.confirmTimer = this.resultTimer = undefined;
    this.confirming = undefined;
    if (this.outside)
      this.host.ownerDocument.removeEventListener(
        'pointerdown',
        this.outside,
        true,
      );
    this.outside = undefined;
    this.popup = undefined;
  }
}
