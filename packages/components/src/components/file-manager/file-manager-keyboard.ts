/** The keys of the content: a grid of rows, or a list box of tiles. */
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import { getNextSelection } from '../tree-view/tree-view-selection.js';
import { handleCommand } from './file-manager-commands.js';
import type { FileManagerState } from './file-manager-state.js';

const TYPEAHEAD_MS = 600;
const PAGE_STEP = 10;
const typed = new WeakMap<FileManagerState, { text: string; at: number }>();

/** The ids on screen, as `getNextSelection` reads them. */
const getRows = (host: FileManagerState) =>
  host.getVisibleItems().map((item) => ({ key: item.id }));

/** A selection gesture on one item: plain, Ctrl or Cmd, or Shift. */
export function setItemSelection(
  host: FileManagerState,
  id: string,
  gesture: { toggle?: boolean; range?: boolean },
): void {
  if (!gesture.range) host.anchorId = id;
  const next = getNextSelection(
    host.selectionMode,
    new Set(host.selectedIds),
    id,
    { rows: getRows(host), anchor: host.anchorId, canSelect: () => true },
    gesture,
  );
  if (next) host.select(next);
}

/** Gives an item the tab stop and the focus. */
export function setItemFocus(host: FileManagerState, id: string): void {
  host.focusedId = id;
  host.wantsFocus = true;
  const at = host.getVisibleItems().findIndex((item) => item.id === id);
  if (at >= host.limit) host.limit = at + 1;
  host.requestUpdate();
}

/** Tiles in one row of the grid; 1 in the list. */
function getColumns(host: FileManagerState): number {
  if (host.view !== 'grid') return 1;
  const tiles = host.renderRoot.querySelectorAll<HTMLElement>('.tile');
  let count = 0;
  while (tiles[count] && tiles[count]!.offsetTop === tiles[0]!.offsetTop)
    count++;
  return count || 1;
}

/** The index a movement key leads to, or undefined for other keys. */
function getTargetIndex(
  host: FileManagerState,
  key: string,
  index: number,
  count: number,
): number | undefined {
  const last = count - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return last;
  if (key === 'PageUp') return Math.max(0, index - PAGE_STEP);
  if (key === 'PageDown') return Math.min(last, index + PAGE_STEP);
  const vertical = key === 'ArrowUp' || key === 'ArrowDown';
  const isGrid = host.view === 'grid';
  if (!vertical && !(isGrid && (key === 'ArrowLeft' || key === 'ArrowRight')))
    return undefined;
  return nextRovingIndex(index, key, {
    count,
    columns: getColumns(host),
    rtl: host.matches(':dir(rtl)'),
    isEnabled: () => true,
  });
}

function handleMovement(
  host: FileManagerState,
  event: KeyboardEvent,
  index: number,
): boolean {
  const items = host.getVisibleItems();
  const to = getTargetIndex(host, event.key, index, items.length);
  if (to === undefined || event.altKey) return false;
  const id = items[to]!.id;
  if (event.shiftKey && host.selectionMode === 'multiple') {
    host.anchorId ??= items[index]!.id;
    setItemSelection(host, id, { range: true });
  } else if (!(event.ctrlKey || event.metaKey)) setItemSelection(host, id, {});
  setItemFocus(host, id);
  return true;
}

/** Jumps to the next name that starts with what is being typed. */
function handleTypeahead(
  host: FileManagerState,
  event: KeyboardEvent,
  index: number,
): boolean {
  if (event.key.length !== 1 || event.key === ' ') return false;
  const now = Date.now();
  let entry = typed.get(host);
  if (!entry || now - entry.at > TYPEAHEAD_MS)
    typed.set(host, (entry = { text: '', at: now }));
  entry.text += event.key.toLocaleLowerCase();
  entry.at = now;
  const items = host.getVisibleItems();
  const start = entry.text.length === 1 ? index + 1 : index;
  for (let step = 0; step < items.length; step++) {
    const item = items[(start + step) % items.length]!;
    if (item.name.toLocaleLowerCase().startsWith(entry.text)) {
      setItemSelection(host, item.id, {});
      setItemFocus(host, item.id);
      break;
    }
  }
  return true;
}

/** Ctrl or Cmd with A, C, X and V. */
function getShortcut(key: string): string | undefined {
  const shortcuts: Record<string, string> = {
    c: 'copy-items',
    x: 'cut',
    v: 'paste',
    a: 'all',
  };
  return shortcuts[key.toLowerCase()];
}

/** The command a key asks for, on the item at `id`. */
function getCommandOfKey(
  host: FileManagerState,
  event: KeyboardEvent,
): string | undefined {
  const command = event.ctrlKey || event.metaKey;
  if (event.key === 'Backspace' && command) return 'delete';
  if (event.key === 'ArrowUp' && event.altKey) return 'up';
  if (command) return getShortcut(event.key);
  if (event.key === 'Backspace') return host.folderId ? 'up' : undefined;
  if (event.key === 'F2') return 'rename';
  if (event.key === 'Delete') return 'delete';
  if (event.key === 'Enter') return 'open';
  return undefined;
}

/** Handles a key on the item at `id`; says whether it was used. */
export function handleItemKey(
  host: FileManagerState,
  event: KeyboardEvent,
  id: string,
): boolean {
  const index = host.getVisibleItems().findIndex((item) => item.id === id);
  if (index < 0) return false;
  const command = getCommandOfKey(host, event);
  if (command === 'all') host.selectAll();
  else if (command) {
    const ids = host.selectedIds.includes(id) ? host.selectedIds : [id];
    const own = command === 'rename' || command === 'open';
    handleCommand(host, command, host.getItems(own ? [id] : ids));
    if (command === 'up') host.wantsFocus = true;
  } else if (event.key === ' ')
    setItemSelection(host, id, {
      toggle: host.selectionMode === 'multiple',
      range: event.shiftKey,
    });
  else if (event.key === 'Escape' && host.selectedIds.length)
    host.clearSelection();
  else
    return (
      handleMovement(host, event, index) ||
      (!event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        handleTypeahead(host, event, index))
    );
  return true;
}
