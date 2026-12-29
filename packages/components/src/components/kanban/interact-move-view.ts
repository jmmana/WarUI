import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';
import { getBoardUi } from './board-state.js';
import { getCardElement } from './interact-focus.js';

const marked = new WeakMap<KanbanHost, HTMLElement>();

/** Draws what the app's placeholder gives, or a copy of the card for `ghost-card`. */
function renderContent(
  host: KanbanHost,
  marker: HTMLElement,
  card: KanbanCard,
): void {
  const style = host.keyboard?.movePlaceholder;
  if (typeof style === 'function') {
    try {
      marker.replaceChildren(style(card));
      return;
    } catch (error) {
      // A broken template keeps the outline, and the app still hears of it.
      reportError(error);
    }
  }
  const source = getCardElement(host, card.id);
  if (style !== 'ghost-card' || !source) return marker.replaceChildren();
  const copy = marker.ownerDocument.createElement('div');
  copy.innerHTML = source.innerHTML;
  copy.inert = true;
  copy.style.opacity = '0.5';
  marker.replaceChildren(copy);
}

/** Marks a refused place with a sign and a dashed frame, not by colour alone. */
function renderBlocked(marker: HTMLElement): void {
  Object.assign(marker.style, {
    blockSize: 'auto',
    background: 'transparent',
    borderWidth: '2px',
    borderStyle: 'dashed',
    borderColor: 'var(--war-color-danger)',
    textAlign: 'center',
    listStyle: 'none',
  });
  marker.replaceChildren('\u26D4');
}

/** Gives the drop marker of a keyboard move the look the app chose. */
function renderPlaceholder(host: KanbanHost): void {
  const marker = host.renderRoot.querySelector<HTMLElement>('.war-kanban-drop');
  const id = getBoardUi(host).dragIds[0] ?? '';
  const card = host.viewCards.find((item) => item.id === id);
  const style = host.keyboard?.movePlaceholder ?? 'line';
  if (!marker || !card) return;
  marker.setAttribute('aria-hidden', 'true');
  const { target } = getBoardUi(host);
  marker.removeAttribute('style');
  if (target?.isBlocked) return renderBlocked(marker);
  if (style === 'line') return marker.replaceChildren();
  const height = getCardElement(host, id)?.getBoundingClientRect().height;
  Object.assign(marker.style, {
    blockSize: 'auto',
    minBlockSize: `${height || 48}px`,
    margin: '0',
    background: 'transparent',
    borderWidth: '2px',
    borderStyle: 'dashed',
    borderColor: 'var(--war-color-primary)',
    borderRadius: '0.5rem',
    listStyle: 'none',
  });
  renderContent(host, marker, card);
}

/** Removes the highlight of the column a keyboard move points at. */
export function handleMoveViewEnd(host: KanbanHost): void {
  const column = marked.get(host);
  column?.removeAttribute('data-move-target');
  column?.style.removeProperty('background-color');
  marked.delete(host);
}

/** Draws the placeholder and the target column, and scrolls to the placeholder. */
export function renderMoveView(host: KanbanHost, isFirst: boolean): void {
  renderPlaceholder(host);
  handleMoveViewEnd(host);
  const columnId = getBoardUi(host).target?.columnId;
  const column = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
  ).find((item) => item.dataset['columnId'] === columnId);
  if (column && host.keyboard?.targetColumnHighlight !== false) {
    column.setAttribute('data-move-target', '');
    column.style.backgroundColor =
      'color-mix(in srgb, var(--war-color-primary) 12%, var(--war-color-surface))';
    marked.set(host, column);
  }
  // No smooth scrolling, so reduced motion needs nothing else.
  if (!isFirst && host.keyboard?.autoScrollOnMove !== false)
    host.renderRoot
      .querySelector('.war-kanban-drop')
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}
