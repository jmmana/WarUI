import { apiHooks } from './api-hooks.js';
import {
  openRefusedEditor,
  setEditorError,
  type RefusedEditing,
} from './interact-editor-error.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';
import { getBoardUi, type EditingState } from './board-state.js';
import { getBoardText } from './kanban-text.js';
import { applyOfferedChange } from './interact-commit.js';
import { getColumnElement, focusCard } from './interact-focus.js';
import { getColumnId, isColumnFull } from './interact-move.js';
import { setAnnouncement } from './interact-session.js';
import { setSelection } from './interact-selection.js';
import { createChangeEntries } from './interact-changes.js';
import { canChange } from './data-access.js';
import { createTempId } from './data-temp.js';
import { isCardLocked } from './interact-lock.js';

let created = 0;

/** Returns a new id that no card or column of this page has had. */
function createId(prefix: string): string {
  created += 1;
  return `${prefix}-${Date.now().toString(36)}-${created}`;
}

/** Opens an inline editor and focuses it. */
export async function openEditor(
  host: KanbanHost,
  editing: EditingState,
): Promise<void> {
  if (host.readOnly || !host.editable) return;
  if (editing.kind === 'card' && !canChange(host, 'update')) return;
  if (editing.kind === 'card' && isCardLocked(host, editing.id)) return;
  getBoardUi(host).editing = editing;
  host.requestUpdate();
  await host.updateComplete;
  const input =
    host.renderRoot.querySelector<HTMLInputElement>('[data-editor]');
  input?.focus();
  input?.select();
}

/** Adds a card at the end of a column (and lane). */
function createCard(
  host: KanbanHost,
  title: string,
  columnId: string,
  laneId?: string,
): string | undefined {
  if (isColumnFull(host, columnId, 1)) return;
  const card: Record<string, unknown> = {
    id: host.dataAdapter ? createTempId(host) : createId('card'),
    title,
    [host.columnKeyField]: columnId,
  };
  if (host.swimlaneField && laneId) card[host.swimlaneField] = laneId;
  const detail = {
    card: card as unknown as KanbanCard,
    columnId,
    source: 'quickAdd' as const,
  };
  const added = applyOfferedChange(host, 'card-add', detail, () => ({
    cards: createChangeEntries(
      host.viewCards,
      [...host.viewCards, detail.card],
      [detail.card.id],
    ),
  }));
  if (added)
    setAnnouncement(host, getBoardText(host)('kanbanAdded', { title }));
  return added ? undefined : apiHooks.get(host)?.getReason(detail);
}

/** Adds a column at the end. */
function createColumn(host: KanbanHost, title: string): void {
  const detail = {
    column: { id: createId('column'), title } as KanbanColumn,
    index: host.columns.length,
  };
  const added = applyOfferedChange(host, 'column-add', detail, () => ({
    columns: createChangeEntries(
      host.columns,
      [...host.columns, detail.column],
      [detail.column.id],
    ),
  }));
  if (added)
    setAnnouncement(host, getBoardText(host)('kanbanAdded', { title }));
}

/** Renames a card or a column. */
function updateTitle(
  host: KanbanHost,
  kind: 'card' | 'column',
  id: string,
  title: string,
): string | undefined {
  const list: readonly (KanbanCard | KanbanColumn)[] =
    kind === 'card' ? host.viewCards : host.columns;
  const index = list.findIndex((item) => item.id === id);
  const previous = list[index];
  if (!previous || previous.title === title) return;
  // The answer to an earlier change would put the old card back over this one.
  if (isCardLocked(host, id)) return;
  const item = { ...previous, title };
  const next = list.map((other) => (other === previous ? item : other));
  if (kind === 'card') {
    const detail = { card: item, previous };
    const isDone = applyOfferedChange(host, 'card-edit', detail, () => ({
      cards: createChangeEntries(host.viewCards, next as KanbanCard[], [id]),
    }));
    return isDone ? undefined : apiHooks.get(host)?.getReason(detail);
  } else {
    applyOfferedChange(host, 'column-edit', { column: item, index }, () => ({
      columns: createChangeEntries(host.columns, next as KanbanColumn[], [id]),
    }));
  }
}

/** Makes the change an editor asked for; returns why a handler refused it. */
function applyEditor(
  host: KanbanHost,
  editing: EditingState,
  title: string,
): string | undefined {
  if (editing.kind === 'new-card')
    return createCard(host, title, editing.id, editing.laneId);
  if (editing.kind !== 'new-column')
    return updateTitle(host, editing.kind, editing.id, title);
  createColumn(host, title);
  return undefined;
}

/** A blank quick-add creates nothing and stays open for the title. */
function handleBlankAdd(
  host: KanbanHost,
  input: HTMLInputElement,
  columnId: string,
): void {
  const reason = apiHooks.get(host)?.getBlankReason(columnId);
  if (reason !== undefined) setEditorError(input, reason);
}

/** Saves or drops the open editor; `keepOpen` leaves a quick-add ready for the next card. */
export function closeEditor(
  host: KanbanHost,
  input: HTMLInputElement,
  save: boolean,
  keepOpen = false,
): void {
  const ui = getBoardUi(host);
  const editing: RefusedEditing | undefined = ui.editing;
  if (!editing) return;
  const title = input.value.trim();
  if (keepOpen && save && !title && editing.kind === 'new-card')
    return handleBlankAdd(host, input, editing.id);
  const again = keepOpen && save && title !== '' && editing.kind === 'new-card';
  // Leaving a refused text as it was gives it up, so focus is never trapped.
  const isGivenUp = !keepOpen && editing.refused === input.value;
  setEditorError(input);
  if (again) input.value = '';
  else ui.editing = undefined;
  const reason =
    save && title && !isGivenUp ? applyEditor(host, editing, title) : undefined;
  host.requestUpdate();
  if (reason !== undefined) {
    // The field of an edit shows the value the card still has.
    const value =
      editing.kind === 'card' || editing.kind === 'column'
        ? getTitle(host, editing.kind, editing.id)
        : title;
    void openRefusedEditor(host, editing, value, reason);
  } else if (!again && keepOpen && editing.kind === 'card')
    void focusCard(host, editing.id);
}

/** Returns the title a card or column has now. */
function getTitle(
  host: KanbanHost,
  kind: 'card' | 'column',
  id: string,
): string {
  const list = kind === 'card' ? host.viewCards : host.columns;
  return list.find((item) => item.id === id)?.title ?? '';
}

/** Deletes cards and moves focus to the next one. */
export function applyCardDelete(
  host: KanbanHost,
  ids: readonly string[],
): void {
  const cards = host.viewCards.filter(
    (card) => ids.includes(card.id) && !isCardLocked(host, card.id),
  );
  if (!cards.length) return;
  const at = host.viewCards.indexOf(cards[0]!);
  const columnId = getColumnId(host, cards[0]!);
  const rest = host.viewCards.filter((card) => !cards.includes(card));
  const change = {
    cards: createChangeEntries(
      host.viewCards,
      rest,
      cards.map((card) => card.id),
    ),
  };
  if (!applyOfferedChange(host, 'card-delete', { cards }, () => change)) return;
  setAnnouncement(
    host,
    getBoardText(host)('kanbanDeleted', { count: cards.length }),
  );
  const gone = new Set(cards.map((card) => card.id));
  if (host.selectedIds?.some((id) => gone.has(id)))
    setSelection(
      host,
      host.selectedIds.filter((id) => !gone.has(id)),
    );
  const next =
    rest.slice(at).find((card) => getColumnId(host, card) === columnId) ??
    rest
      .slice(0, at)
      .reverse()
      .find((card) => getColumnId(host, card) === columnId);
  if (next) void focusCard(host, next.id);
  else
    void host.updateComplete.then(() =>
      getColumnElement(host, columnId)?.focus(),
    );
}

/** Deletes a column together with its cards. */
export function applyColumnDelete(host: KanbanHost, columnId: string): void {
  const index = host.columns.findIndex((column) => column.id === columnId);
  const column = host.columns[index];
  if (!column) return;
  const gone = host.viewCards.filter(
    (card) => getColumnId(host, card) === columnId,
  );
  if (gone.some((card) => isCardLocked(host, card.id))) return;
  const change = {
    columns: createChangeEntries(
      host.columns,
      host.columns.filter((item) => item !== column),
      [columnId],
    ),
    cards: createChangeEntries(
      host.viewCards,
      host.viewCards.filter((card) => !gone.includes(card)),
      gone.map((card) => card.id),
    ),
  };
  if (
    applyOfferedChange(host, 'column-delete', { column, index }, () => change)
  )
    setAnnouncement(
      host,
      getBoardText(host)('kanbanDeleted', { count: gone.length + 1 }),
    );
}
