import type { WarCardGroupEventMap } from './card-events.js';
import { getCardGroupElement } from './card-group-host.js';
import {
  type GroupCard,
  isCard,
  offsetOf,
  clearState,
  placeBefore,
} from './card-group.js';
import { getCount } from './war-card-group-helpers.js';
import type { WarCardBatch } from './war-card-group.js';
import type { WarCardGroup } from './war-card-group.js';
import { CardGroupReconcileBase } from './card-group-base-reconcile.js';

/** Holds the event listener overloads, batching, filtering, entering, exiting, scrolling and moving API of the card group. */
export class CardGroupApiBase extends CardGroupReconcileBase {
  override addEventListener<K extends keyof WarCardGroupEventMap>(
    type: K,
    listener: (this: WarCardGroup, event: WarCardGroupEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener<K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (this: HTMLElement, event: HTMLElementEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void;

  override addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    super.addEventListener(type, listener, options);
  }

  // Public API

  /** Groups several changes into one layout pass: `batch(fn)`, or `batch.begin()` and `batch.end()`. Nested batches are supported. */
  get batch(): WarCardBatch {
    if (!this.batchApi) {
      const run = <T>(fn: () => T): T => {
        this.gate.begin();
        let isDeferred = false;
        try {
          const result = fn();
          if (result instanceof Promise) {
            isDeferred = true;
            return result.finally(() => this.endBatch()) as T;
          }
          return result;
        } finally {
          if (!isDeferred) this.endBatch();
        }
      };
      this.batchApi = Object.assign(run, {
        begin: () => this.gate.begin(),
        end: () => this.endBatch(),
      });
    }
    return this.batchApi;
  }

  /** The cards the group manages: its own `war-card` children (nested groups and other children are left alone). */
  cards(): GroupCard[] {
    if (this.virtual)
      return [
        ...(this.renderRoot?.querySelectorAll<HTMLElement>('war-card') ?? []),
      ].filter(isCard);
    return [...this.children].filter(
      (child): child is GroupCard => isCard(child) && child.slot === '',
    );
  }

  /** Clears the filter text and predicate. */
  clearFilter(): void {
    this.filter = '';
    this.predicate = undefined;
  }

  /** Plays the entrance of the visible cards. Resolves when it ends; a newer animation interrupts it. */
  enter(): Promise<void> {
    return this.play('enter', this.visibleCards());
  }

  /** Plays the exit of the visible cards. The cards stay in place; hide or remove them afterwards. */
  exit(): Promise<void> {
    return this.play('exit', this.visibleCards());
  }

  /** Columns in use: the matching breakpoint, else `columns`. */
  get effectiveColumns(): number {
    const base = Math.min(12, getCount(this.columns, 1, 1));
    const list = Array.isArray(this.columnBreakpoints)
      ? this.columnBreakpoints
      : [];
    let result = base;
    let at = -1;
    for (const entry of list) {
      const min = Number(entry?.minWidth);
      const cols = Math.floor(Number(entry?.columns));
      if (
        Number.isFinite(min) &&
        cols >= 1 &&
        min <= this.inlineWidth &&
        min >= at
      ) {
        result = Math.min(12, cols);
        at = min;
      }
    }
    return result;
  }

  /** Scrolls a virtual list to the item at `index`. */
  scrollToIndex(index: number): void {
    const total = this.itemList().length;
    if (total === 0) return;
    const target = Math.min(total - 1, Math.max(0, Math.floor(index)));
    const top = offsetOf(
      Math.floor(target / this.effectiveColumns),
      this.estimate(),
      this.sizes,
    );
    const viewport =
      this.renderRoot.querySelector<HTMLElement>('[part~="viewport"]');
    if (viewport) viewport.scrollTop = top;
    this.scrollOffset = top;
  }

  /** Removes the persisted state of `storage-key`. */
  clearPersisted(): boolean {
    const ok = clearState(this.storageOf(), this.storageKey);
    if (ok)
      this.emit('group-persist', { action: 'clear', key: this.storageKey });
    return ok;
  }

  /** Moves a card of this group into `target` (before `index`, or last). False when the move is refused. */
  moveCard(
    card: HTMLElement,
    target: WarCardGroup,
    index = -1,
    via: 'pointer' | 'keyboard' | 'api' = 'api',
  ): boolean {
    if (
      !isCard(card) ||
      target === getCardGroupElement(this) ||
      !this.cards().includes(card)
    )
      return false;
    if (!target.accepts(card, getCardGroupElement(this))) return false;
    const peers = target.cards();
    const ref = index >= 0 ? (peers[index] ?? null) : null;
    const detail = {
      id: card.id,
      via,
      index: ref ? index : peers.length,
      source: this.identity(),
      target: target.identity(),
    };
    if (!target.emit('group-move', detail, { cancelable: true })) return false;
    placeBefore(target, card, ref);
    if (via === 'keyboard') this.composition.defer(() => card.focus());
    target.say(
      this.i18n.message('cardGroupMoved', {
        title: card.label || card.heading || card.id,
        group: target.label || this.i18n.message('cardGroupAnother'),
      }),
    );
    return true;
  }
}
