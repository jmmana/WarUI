/** Keyboard use of the treegrid, following the WAI-ARIA pattern. */
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import type { GridRow, PropertyRow } from './property-rows.js';
import { getState } from './grid-state.js';
import { openPinMenu } from './pinning.js';
import { applyPathReset } from './reset.js';
import { handleResetKey } from './row-reset.js';
import { canStep } from './history.js';
import { applyHistory } from './history-step.js';
import { applyCancel, getEditorStep, hasOwnUndo } from './editor-undo.js';
import { getHistoryKey } from './history-keys.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { isLockedRow, toggleRow } from './row-render.js';
import { getRegion } from './binding.js';
import { handleTipClose } from './description-tip.js';
import { formatScalar } from './property-infer.js';
import { getSideAction, handleCellStep } from './side-keys.js';
import { loadOptional, type GridContext } from './features/grid.js';
import type * as Collections from './features/collections.js';

interface Press {
  readonly context: GridContext;
  readonly rows: readonly GridRow[];
  readonly row: GridRow;
  readonly element: HTMLElement;
  readonly event: KeyboardEvent;
}

const EDITOR = '[part="value"] :is(input, select, textarea)';

/** Where one types, and the browser has an undo of its own. */
const TEXT =
  'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=button], [type=submit], [type=reset], [type=file])';

/** The key events the history already had its say on. */
const asked = new WeakSet<Event>();

function focusRow({ context }: Press, id: string): void {
  const state = getState(context.host);
  state.active = state.pendingFocus = id;
  context.host.requestUpdate();
}

function loadCollections(context: GridContext): typeof Collections | undefined {
  return loadOptional<typeof Collections>(context.host, 'collections');
}

/** Left and Right close and open, or go to the parent and first child. */
function handleSideways(press: Press, open: boolean): void {
  const { context, rows, row } = press;
  const expandable = row.kind === 'category' || row.expandable;
  const index = rows.indexOf(row);
  if (expandable && row.expanded !== open) return toggleRow(context, row);
  if (open) {
    const next = rows[index + 1];
    if (next && next.level > row.level) focusRow(press, next.id);
    return;
  }
  for (let i = index - 1; i >= 0; i--)
    if (rows[i]!.level < row.level) return focusRow(press, rows[i]!.id);
}

function handleSideAction(press: Press, action: 'expand' | 'collapse'): void {
  const { context, row, event } = press;
  context.emit('key-action', { key: event.key, action, row: row.id });
  if (!handleCellStep(press, action === 'expand'))
    handleSideways(press, action === 'expand');
}

/** Puts the focus in the editor of the row; false when it has none. */
function focusEditor(element: HTMLElement): boolean {
  const editor =
    element.querySelector<HTMLElement>('[part="editor"]') ??
    element.querySelector<HTMLElement>(
      '[part="value"] :is(input,select,button)',
    );
  editor?.focus();
  return Boolean(editor);
}

/** Enters the editor, or says that the property is read-only. */
function handleEdit({ context, row, element }: Press): void {
  if (row.kind === 'property' && isLockedRow(context, row))
    getRegion(context.host).announce(context.text('propertyGridReadOnly'));
  else focusEditor(element);
}

function handleActivate(press: Press): void {
  const { context, row, element, event } = press;
  if (row.kind === 'category') return toggleRow(context, row);
  const action = element.querySelector<HTMLElement>('.link, [part="retry"]');
  if (action) return action.click();
  if (row.expandable) return toggleRow(context, row);
  const box = element.querySelector<HTMLInputElement>('[type="checkbox"]');
  if (box && event.key === ' ') return box.click();
  handleEdit(press);
}

/** Delete removes an array item, or puts a changed property back. */
function handleDelete({ context, row }: Press): void {
  if (row.kind !== 'property' || context.host.readOnly) return;
  if (context.isDisabled || row.readOnly) return;
  if (row.item) void loadCollections(context)?.applyRemoval(context, row);
  else if (row.changed) void applyPathReset(context, row.path);
}

function handleAdd({ context, row }: Press): void {
  if (row.kind !== 'property' || context.host.readOnly) return;
  if (!context.isDisabled)
    void loadCollections(context)?.createListItem(context, row);
}

/** Jumps to the next row whose name starts with what was just typed. */
const typed = new WeakMap<object, { text: string; at: number }>();

function handleTypeAhead(press: Press): boolean {
  const { context, rows, row, event } = press;
  if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey)
    return false;
  const last = typed.get(context.host);
  const fresh = !last || event.timeStamp - last.at > 500;
  const text = (fresh ? '' : last.text) + event.key.toLocaleLowerCase();
  typed.set(context.host, { text, at: event.timeStamp });
  const start = rows.indexOf(row) + (text.length > 1 ? 0 : 1);
  const found = [...rows.slice(start), ...rows.slice(0, start)].find((r) =>
    r.label.toLocaleLowerCase().startsWith(text),
  );
  if (found) focusRow(press, found.id);
  return true;
}

/** Undoes or redoes; with nothing to do the key goes on to the page. */
function handleHistory(
  { context, event }: Pick<Press, 'context' | 'event'>,
  step: 'undo' | 'redo',
): boolean {
  // Asked once: what a row decided is not decided again further out.
  asked.add(event);
  if (context.host.readOnly || context.isDisabled) return false;
  // With nothing to do it only says so.
  const taken = canStep(context.host, step);
  void applyHistory(context, step);
  return taken;
}

/** Ctrl or Cmd with C copies the value of the row, read-only or not. */
function handleCopy({ row, event }: Press): boolean {
  if (row.kind !== 'property' || !(event.ctrlKey || event.metaKey))
    return false;
  if (event.key.toLowerCase() !== 'c' || String(getSelection())) return false;
  const text =
    typeof row.value === 'object' && !(row.value instanceof Date)
      ? JSON.stringify(row.value)
      : formatScalar(row.value);
  void navigator.clipboard?.writeText(text).catch(() => {});
  return true;
}

/** The index a vertical key leads to. */
function getTargetIndex({ rows, row, event }: Press): number {
  const index = rows.indexOf(row);
  const { key } = event;
  if (key === 'Home') return 0;
  if (key === 'End') return rows.length - 1;
  if (key === 'PageUp') return Math.max(0, index - 10);
  if (key === 'PageDown') return Math.min(rows.length - 1, index + 10);
  return nextRovingIndex(index, key, {
    count: rows.length,
    columns: 1,
    isEnabled: () => true,
  });
}

const actions: Record<string, (press: Press) => void> = {
  Enter: handleActivate,
  F2: handleEdit,
  ' ': handleActivate,
  Delete: handleDelete,
  Backspace: handleDelete,
  Insert: handleAdd,
  '+': handleAdd,
};

/** Shift+F10 or the Menu key open the menu of a row that has one. */
function handleMenuKey({ context, row, event }: Press): boolean {
  const asked =
    event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
  return asked && row.kind === 'property' && openPinMenu(context, row);
}

/** Keys pressed while the row itself has the focus. */
function handleRowKey(press: Press): boolean {
  const { context, rows, row, event } = press;
  const { key } = event;
  const step = getHistoryKey(context.host, event);
  // A history key does nothing else, also when it has nothing to do.
  if (step) return handleHistory(press, step);
  if (handleCopy(press) || handleMenuKey(press)) return true;
  if (row.kind === 'property' && handleResetKey(context, row, event))
    return true;
  if (event.altKey && (key === 'ArrowUp' || key === 'ArrowDown')) {
    if (row.kind === 'property' && !context.host.readOnly)
      void loadCollections(context)?.applyMove(
        context,
        row,
        key === 'ArrowUp' ? -1 : 1,
      );
    return true;
  }
  if (/^(ArrowUp|ArrowDown|Home|End|PageUp|PageDown)$/.test(key))
    focusRow(press, rows[getTargetIndex(press)]!.id);
  else if (getSideAction(context, key))
    handleSideAction(press, getSideAction(context, key)!);
  else if (Object.hasOwn(actions, key)) actions[key]!(press);
  else return handleTypeAhead(press);
  return true;
}

/** The undo and redo keys in an editor; false when the key stays there. */
function handleEditorHistory(press: Press): boolean {
  const { context, row, element, event } = press;
  const step = getHistoryKey(context.host, event);
  if (!step) return false;
  const input = event.composedPath()[0] as HTMLInputElement;
  if (input.tagName === 'INPUT' && input.type === 'checkbox') {
    element.focus();
    return handleHistory(press, step);
  }
  const what = getEditorStep(context, row as PropertyRow, input, step);
  if (!what) return false;
  element.focus();
  if (what === 'step') handleHistory(press, step);
  return true;
}

/** Escape takes back what was typed; Enter goes back to the row. */
function handleEditorKey(press: Press): boolean {
  const { context, row, element, event } = press;
  const input = event.target as HTMLInputElement;
  const { key } = event;
  if (key === 'Escape') applyCancel(context, row as PropertyRow, input);
  else if (key === 'Enter') {
    if (input.tagName === 'TEXTAREA' && !(event.ctrlKey || event.metaKey))
      return false;
    if (input.tagName === 'BUTTON' || input.tagName === 'SELECT') return false;
  } else return handleEditorHistory(press);
  element.focus();
  return true;
}

/**
 * The undo and redo keys anywhere else in the element: the toolbar, the
 * history panel, the buttons of a row. Text fields keep their own undo, and a
 * key that was handled already is left alone.
 */
export function handleElementKeydown(
  host: WarPropertyGrid,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || event.isComposing || asked.has(event)) return;
  const target = event.composedPath()[0] as Element;
  if (target.matches(TEXT) || hasOwnUndo(target)) return;
  const step = getHistoryKey(host, event);
  if (!step) return;
  const context = (
    host as unknown as { createContext(): GridContext }
  ).createContext();
  if (!handleHistory({ context, event }, step)) return;
  event.preventDefault();
  event.stopPropagation();
}

/** Handles a key pressed on a row or in an editor. */
export function handleKeydown(
  context: GridContext,
  rows: readonly GridRow[],
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || event.isComposing) return;
  const from = event.target as HTMLElement;
  const element = from.closest<HTMLElement>('[data-row]');
  const row = rows.find((r) => r.id === element?.dataset.row);
  if (!element || !row) return;
  // Escape first closes an open tooltip.
  if (event.key === 'Escape' && handleTipClose(element))
    return event.preventDefault();
  const press = { context, rows, row, element, event };
  const onRow = from === element || from.matches('[data-cell]');
  // A custom editor keeps the keys it handles; only Escape leaves it.
  const isKept = !onRow && !from.matches(EDITOR) && event.key !== 'Escape';
  if (isKept && !hasOwnUndo(event.composedPath()[0] as Element)) return;
  const handle = onRow
    ? handleRowKey
    : isKept
      ? handleEditorHistory
      : handleEditorKey;
  if (!handle(press)) return;
  event.preventDefault();
  event.stopPropagation();
}
