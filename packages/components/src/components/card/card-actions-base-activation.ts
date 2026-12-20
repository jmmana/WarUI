import type {
  CardAction,
  CardActionSource,
  CardActionItem,
} from './card-actions-types.js';
import { getKindOf } from './card-actions-shortcuts.js';
import { safeHref } from './card-interaction.js';
import { CardActionsModelBase } from './card-actions-base-model.js';

/** Activates, fires and tracks actions and handles link clicks. */
export abstract class CardActionsActivationBase extends CardActionsModelBase {
  protected abstract openConfirm(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
  ): void;

  // ---- activation ----

  /** Runs an action or a split item; `parent` is the split action of an item. */
  activate(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
    confirmed = false,
  ): void {
    const owner = parent ?? action;
    if (this.state(owner.id) || (parent && (action as CardActionItem).disabled))
      return;
    const type = getKindOf(action);
    if (type === 'toggle' || type === 'switch') {
      const pressed = !this.pressedOf(action);
      if (
        !this.deps.emit(
          'action-toggle',
          { id: action.id, pressed },
          { cancelable: true },
        )
      )
        return;
      this.toggled.set(action.id, pressed);
      this.host.requestUpdate();
      return;
    }
    if (!confirmed && this.needsConfirm(action)) {
      this.openConfirm(action, parent, source);
      return;
    }
    if (!this.fire(action, parent, source)) return;
    const url = type === 'link' ? safeHref(action.href ?? '') : '';
    if (url) this.deps.navigate(url, action.target === '_blank');
  }

  protected fire(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
  ): boolean {
    const owner = parent ?? action;
    const until = (task: Promise<unknown>): void => this.track(owner, task);
    return this.deps.emit(
      'action',
      { id: action.id, parent: parent?.id ?? '', source, until },
      { cancelable: true },
    );
  }

  /** Keeps `owner` loading until `task` settles, then shows its success or error message. */
  protected track(owner: CardAction, task: Promise<unknown>): void {
    this.running.set(owner.id, (this.running.get(owner.id) ?? 0) + 1);
    this.host.requestUpdate();
    void Promise.resolve(task)
      .then(
        () => 'success' as const,
        () => 'error' as const,
      )
      .then((status) => {
        const left = (this.running.get(owner.id) ?? 1) - 1;
        if (left > 0) this.running.set(owner.id, left);
        else this.running.delete(owner.id);
        if (!this.host.isConnected) return;
        const message =
          status === 'success' ? owner.successMessage : owner.errorMessage;
        if (message)
          this.host.actionResult = {
            status,
            message,
            duration: status === 'success' ? 3000 : 0,
          };
        this.host.requestUpdate();
      });
  }

  // ---- links ----

  protected onLink(event: MouseEvent, action: CardAction): void {
    const url = safeHref(action.href ?? '');
    if (!url || this.state(action.id)) {
      event.preventDefault();
      return;
    }
    if (this.needsConfirm(action)) {
      event.preventDefault();
      this.openConfirm(action, undefined, 'pointer');
      return;
    }
    // Let the browser navigate (new tab, modifier keys) unless a listener cancels.
    if (!this.fire(action, undefined, 'pointer')) event.preventDefault();
  }
}
