import type {
  CardAction,
  CardActionResult,
  Shortcut,
  CardActionItem,
} from './card-actions-types.js';
import { parseShortcut } from './card-actions-shortcuts.js';
import { CardActionsStateBase } from './card-actions-base-state.js';

/** Builds the ordered, partitioned and stateful action model. */
export class CardActionsModelBase extends CardActionsStateBase {
  // ---- model ----

  /** Valid actions, primary first, without duplicate ids. */
  list(): CardAction[] {
    const seen = new Set<string>();
    const out: CardAction[] = [];
    const add = (value: unknown): void => {
      if (!value || typeof value !== 'object') return;
      const action = value as CardAction;
      const id = typeof action.id === 'string' ? action.id : '';
      if (!id || seen.has(id)) return;
      seen.add(id);
      out.push(action);
    };
    add(this.host.primaryAction);
    if (Array.isArray(this.host.secondaryActions))
      this.host.secondaryActions.forEach(add);
    return out;
  }

  protected partition(): { shown: CardAction[]; hidden: CardAction[] } {
    const all = this.list();
    const max = Math.floor(Number(this.host.maxVisibleActions));
    if (!(max >= 1) || all.length <= max) return { shown: all, hidden: [] };
    return { shown: all.slice(0, max), hidden: all.slice(max) };
  }

  /** Moves the primary action behind the secondary ones when the action order asks for it (DOM order = visual = keyboard order). */
  protected ordered(shown: CardAction[]): CardAction[] {
    const [first, ...rest] = shown;
    return this.deps.primaryLast() && first && first === this.host.primaryAction
      ? [...rest, first]
      : shown;
  }

  protected result(): CardActionResult | undefined {
    const value = this.host.actionResult;
    return value &&
      (value.status === 'success' || value.status === 'error') &&
      typeof value.message === 'string' &&
      value.message
      ? value
      : undefined;
  }

  protected pressedOf(action: CardAction): boolean {
    return this.toggled.get(action.id) ?? !!action.pressed;
  }

  protected loading(id: string): boolean {
    return this.host.actionLoading.includes(id) || this.running.has(id);
  }

  /** `disabled` cannot be used, `busy` keeps focus but ignores activation. */
  protected state(id: string): 'disabled' | 'busy' | '' {
    if (
      this.host.disabled ||
      this.host.actionsDisabled ||
      this.host.actionDisabled.includes(id) ||
      this.result()?.locked
    )
      return 'disabled';
    if (this.host.busy || this.loading(id) || this.deps.blocked())
      return 'busy';
    return '';
  }

  protected shortcutOf(action: CardAction): Shortcut | undefined {
    return parseShortcut(
      this.host.actionShortcut[action.id] ?? action.shortcut,
    );
  }

  protected needsConfirm(action: CardAction): boolean {
    return (
      !!action.destructive && (action.confirm ?? this.host.confirmDestructive)
    );
  }

  protected items(action: CardAction): CardActionItem[] {
    return Array.isArray(action.items)
      ? action.items.filter(
          (item) => item && typeof item.id === 'string' && item.id,
        )
      : [];
  }
}
