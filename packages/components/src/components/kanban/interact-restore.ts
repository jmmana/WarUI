import {
  getCardElement,
  getColumnElement,
  focusCard,
} from './interact-focus.js';
import type { KanbanHost } from './kanban-host.js';

/** The card that had focus before an update, with its place. */
export interface FocusMemory {
  readonly id: string;
  readonly columnId: string;
  readonly index: number;
  readonly ids: readonly string[];
}

/** Notes which card has focus, before the board draws again. */
export function getFocusMemory(host: KanbanHost): FocusMemory | undefined {
  const root = host.renderRoot as ShadowRoot;
  const card = root.activeElement as HTMLElement | null;
  const id = card?.dataset['cardId'];
  if (id === undefined) return undefined;
  const list = Array.from(
    card!.parentElement!.querySelectorAll<HTMLElement>(
      ':scope > [data-card-id]',
    ),
  );
  return {
    id,
    columnId: card!.parentElement!.dataset['column']!,
    index: list.indexOf(card!),
    ids: list.map((item) => item.dataset['cardId']!),
  };
}

/** Returns the card that takes the place of a focused one that is gone. */
function getFallback(
  host: KanbanHost,
  memory: FocusMemory,
): string | undefined {
  const strategy = host.keyboard?.focusRestoreStrategy ?? 'same-index';
  if (strategy === 'column-header') return undefined;
  const list = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>(
      '.war-kanban-cards > [data-card-id]',
    ),
  )
    .filter((card) => card.parentElement!.dataset['column'] === memory.columnId)
    .map((card) => card.dataset['cardId']!);
  const before = memory.ids.slice(0, memory.index).reverse();
  const after = memory.ids.slice(memory.index + 1);
  const order =
    strategy === 'next'
      ? [...after, ...before]
      : strategy === 'previous'
        ? [...before, ...after]
        : [];
  return (
    order.find((id) => list.includes(id)) ??
    list[Math.min(memory.index, list.length - 1)]
  );
}

/** Focuses the column a lost card was in, or the board when it is gone too. */
function focusColumnOrBoard(host: KanbanHost, columnId: string): void {
  const target =
    getColumnElement(host, columnId) ??
    host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  if (!target) return;
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
  target.focus();
}

/** Puts focus back on the board when the card that had it is no longer drawn. */
export function handleFocusRestore(
  host: KanbanHost,
  memory: FocusMemory | undefined,
): void {
  const root = host.renderRoot as ShadowRoot;
  if (!memory || root.activeElement) return;
  const owner = host.ownerDocument.activeElement;
  // Focus that went elsewhere on the page is left alone.
  if (owner && owner !== host.ownerDocument.body && owner !== (host as Node))
    return;
  // A card drawn again in another place takes its focus back.
  getCardElement(host, memory.id)?.focus({ preventScroll: true });
  if (root.activeElement) return;
  const newId = getFallback(host, memory);
  if (newId !== undefined) void focusCard(host, newId);
  else focusColumnOrBoard(host, memory.columnId);
  const isThere = host.viewCards.some((card) => card.id === memory.id);
  host.emit('focus-restored', {
    oldId: memory.id,
    newId,
    reason: isThere ? 'hidden' : 'removed',
  });
}
