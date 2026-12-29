import { apiHooks } from './api-hooks.js';
import { handleBoundColumns } from './data-columns.js';
import { createViewWatcher } from './board-view.js';
import { setBoardBusy, setLoadingControl } from './board-loading.js';
import { getAxisKey } from './board-axis.js';
import type { WarFeatureController } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanColumnError } from './kanban-types.js';
import { handleRetry, handleColumnErrors } from './board-errors.js';
import { emitRangeChanges, setMeasures } from './board-ranges.js';
import {
  createColumnWatcher,
  handleResizeKey,
  handleResizeReset,
} from './column-resize.js';
import { handleLayoutScroll, handleWheel, setLayout } from './board-layout.js';
import { getBoardUi } from './board-state.js';
import { createReporter } from './board-reports.js';
import { getBoardText } from './kanban-text.js';

const DEFAULT_LABEL = 'Kanban board';

/** Moves focus between columns with the arrow keys, honoring the text direction. */
function handleColumnFocus(host: KanbanHost, event: KeyboardEvent): void {
  const key = getAxisKey(host, event.key);
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
  // Ctrl+Shift+Arrow moves the column itself.
  if (host.reorderable && event.ctrlKey && event.shiftKey) return;
  const columns = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>('.war-kanban-column'),
  );
  const current = columns.findIndex((column) => column === event.target);
  if (current < 0) return;
  const forward = host.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const next = columns[current + (key === forward ? 1 : -1)];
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
  if (button?.dataset['action'] === 'retry')
    handleRetry(host, button.dataset['columnId']);
  if (button?.dataset['action'] !== 'toggle-lane') return;
  const { collapsedLanes } = getBoardUi(host);
  const id = button.dataset['laneId']!;
  if (apiHooks.get(host)?.lane(id)) return;
  if (!collapsedLanes.delete(id)) collapsedLanes.add(id);
  host.requestUpdate();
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
    host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-action="toggle-lane"]',
    ),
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

/** Warns once, in development, that a filling board has a parent without height. */
function handleZeroParent(host: KanbanHost, hasWarned: boolean): boolean {
  const isZero =
    host.heightMode === 'fill-parent' && host.parentElement?.clientHeight === 0;
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (development && isZero && !hasWarned)
    console.warn(
      'WarKanban: fill-parent requires a parent with a non-zero height',
    );
  return isZero;
}

/** Returns how a board listener is attached: scroll in capture, wheel able to cancel. */
function getListenerOptions(type: string): AddEventListenerOptions {
  return type === 'wheel' ? { passive: false } : { capture: type === 'scroll' };
}

/** Lists what drawing the board listens to. */
function createBoardListeners(
  host: KanbanHost,
): readonly (readonly [string, (event: Event) => void])[] {
  return [
    [
      'keydown',
      (event) => {
        handleColumnFocus(host, event as KeyboardEvent);
        handleResizeKey(host, event as KeyboardEvent);
      },
    ],
    ['click', (event) => handleBoardClick(host, event)],
    [
      'scroll',
      (event) => {
        handleCellScroll(host, event);
        handleLayoutScroll(host, event);
      },
    ],
    ['wheel', (event) => handleWheel(host, event as WheelEvent)],
    ['dblclick', (event) => handleResizeReset(host, event)],
  ];
}

/** Adds or removes the listeners of the board on its root. */
function setListeners(
  host: KanbanHost,
  listeners: ReturnType<typeof createBoardListeners>,
  method: 'addEventListener' | 'removeEventListener',
): void {
  for (const [type, listener] of listeners)
    host.renderRoot[method](type, listener, getListenerOptions(type));
}

/** Listens on the board for what drawing it needs: column focus, scrolling, size and locale. */
export function createBoardController(host: KanbanHost): WarFeatureController {
  const listeners = createBoardListeners(host);
  const applied = new Map<string, number>();
  const columnState = createViewWatcher(host, createColumnWatcher(host));
  const watcher = createSizeWatcher(host);
  let unwatch: (() => void) | undefined;
  let hasWarned = false;
  let laneSignature = '';
  const reported = new WeakSet<KanbanColumnError>();
  const ranges = new Map<string, string>();
  const reporter = createReporter(host);
  setLoadingControl(host);
  return {
    willUpdate(changes) {
      handleBoundColumns(host);
      reporter.willUpdate(changes);
    },
    hostConnected() {
      setListeners(host, listeners, 'addEventListener');
      columnState.connect();
      unwatch = watchLocale(host, () => host.requestUpdate());
    },
    hostDisconnected() {
      setListeners(host, listeners, 'removeEventListener');
      columnState.disconnect();
      watcher.stop();
      unwatch?.();
    },
    updated(changes) {
      reporter.updated(changes);
      setBoardBusy(host);
      laneSignature = emitLanesBuilt(host, laneSignature);
      // A new size changes which cards the next window must mount.
      if (setMeasures(host)) queueMicrotask(() => host.requestUpdate());
      emitRangeChanges(host, ranges);
      setLayout(host, applied);
      columnState.update();
      handleColumnErrors(host, reported);
      updateBoardLabel(host);
      updateScrollability(host);
      watcher.observe();
      hasWarned = handleZeroParent(host, hasWarned);
    },
  };
}
