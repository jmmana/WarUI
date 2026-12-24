import type { WarFeatureController } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import type { KanbanHost } from './kanban-host.js';
import { getBoardUi } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import { VIRTUAL_THRESHOLD } from './board-window.js';

const DEFAULT_LABEL = 'Kanban board';

/** Moves focus between columns with the arrow keys, honoring the text direction. */
function handleColumnFocus(host: KanbanHost, event: KeyboardEvent): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const columns = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
  );
  const current = columns.findIndex((column) => column === event.target);
  if (current < 0) return;
  const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const next = columns[current + (event.key === forward ? 1 : -1)];
  if (!next) return;
  event.preventDefault();
  next.focus();
}

/** Remembers the scroll position of a long column and renders the cards now in view. */
function handleCellScroll(host: KanbanHost, event: Event): void {
  const cell = event.target as HTMLElement;
  if (!cell.matches?.('.war-kanban-cards[data-virtual]')) return;
  getBoardUi(host).scroll.set(cell.dataset['cell']!, cell.scrollTop);
  host.requestUpdate();
}

/** Handles the controls every board has: Retry and the lane headings. */
function handleBoardClick(host: KanbanHost, event: Event): void {
  const button = (event.target as HTMLElement).closest<HTMLElement>(
    '[data-action]',
  );
  if (button?.dataset['action'] === 'retry') host.emit('retry', {});
  if (button?.dataset['action'] !== 'toggle-lane') return;
  const { collapsedLanes } = getBoardUi(host);
  const id = button.dataset['laneId']!;
  if (!collapsedLanes.delete(id)) collapsedLanes.add(id);
  host.requestUpdate();
}

/** Stores the height of the mounted cards of long columns for the next window. */
function measureCardHeights(host: KanbanHost): void {
  if (host.cards.length <= VIRTUAL_THRESHOLD) return;
  const ui = getBoardUi(host);
  const cards = host.renderRoot.querySelectorAll<HTMLElement>(
    '[data-virtual] > [data-card-id]',
  );
  for (const card of cards) {
    const height = card.offsetHeight;
    if (height) ui.heights.set(card.dataset['cardId']!, height + 8);
  }
}

/** Stores whether the board scrolls, so it can take a tab stop. */
function updateScrollability(host: KanbanHost): void {
  const board = host.renderRoot.querySelector<HTMLElement>('[part="board"]');
  if (!board) return;
  host.scrollable =
    board.scrollHeight > board.clientHeight ||
    board.scrollWidth > board.clientWidth;
}

/** Names the board region in the locale when the app gave no name. */
function updateBoardLabel(host: KanbanHost): void {
  if (host.boardLabel !== DEFAULT_LABEL) return;
  host.renderRoot
    .querySelector('[part="board"]')
    ?.setAttribute('aria-label', getBoardText(host)('kanbanBoard'));
}

/** Says once per rebuild which lanes the board drew; returns what it drew. */
function emitLanesBuilt(host: KanbanHost, previous: string): string {
  if (!host.swimlaneField) return '';
  const laneKeys = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('[data-action="toggle-lane"]'),
    (button) => button.dataset['laneId']!,
  );
  if (!laneKeys.length) return previous;
  const next = JSON.stringify([host.swimlaneField, laneKeys]);
  if (next !== previous) host.emit('swimlanes-built', { laneKeys });
  return next;
}

/** Creates the size watcher of a board. */
function createSizeWatcher(host: KanbanHost): {
  observe(): void;
  stop(): void;
} {
  let observer: ResizeObserver | undefined;
  return {
    observe() {
      if (typeof ResizeObserver === 'undefined' || !host.isConnected) return;
      observer ??= new ResizeObserver(() => updateScrollability(host));
      observer.disconnect();
      for (const element of host.renderRoot.querySelectorAll(
        '[part="board"], [part="column"]',
      ))
        observer.observe(element);
      if (host.heightMode === 'fill-parent' && host.parentElement)
        observer.observe(host.parentElement);
    },
    stop() {
      observer?.disconnect();
      observer = undefined;
    },
  };
}

/** Listens on the board for what drawing it needs: column focus, scrolling, size and locale. */
export function createBoardController(host: KanbanHost): WarFeatureController {
  const onKeydown = (event: Event): void =>
    handleColumnFocus(host, event as KeyboardEvent);
  const onScroll = (event: Event): void => handleCellScroll(host, event);
  const onClick = (event: Event): void => handleBoardClick(host, event);
  const watcher = createSizeWatcher(host);
  let unwatch: (() => void) | undefined;
  let hasWarned = false;
  let laneSignature = '';
  return {
    hostConnected() {
      host.renderRoot.addEventListener('keydown', onKeydown);
      host.renderRoot.addEventListener('click', onClick);
      host.renderRoot.addEventListener('scroll', onScroll, true);
      unwatch = watchLocale(host, () => host.requestUpdate());
    },
    hostDisconnected() {
      host.renderRoot.removeEventListener('keydown', onKeydown);
      host.renderRoot.removeEventListener('click', onClick);
      host.renderRoot.removeEventListener('scroll', onScroll, true);
      watcher.stop();
      unwatch?.();
    },
    updated() {
      laneSignature = emitLanesBuilt(host, laneSignature);
      measureCardHeights(host);
      updateBoardLabel(host);
      updateScrollability(host);
      watcher.observe();
      const zeroParent =
        host.heightMode === 'fill-parent' &&
        host.parentElement?.clientHeight === 0;
      const development = (
        host.constructor as unknown as { development: boolean }
      ).development;
      if (development && zeroParent && !hasWarned)
        console.warn(
          'WarKanban: fill-parent requires a parent with a non-zero height',
        );
      hasWarned = zeroParent;
    },
  };
}
