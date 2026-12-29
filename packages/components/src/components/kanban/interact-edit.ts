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
): void {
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
): void {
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
    applyOfferedChange(host, 'card-edit', { card: item, previous }, () => ({
      cards: createChangeEntries(host.viewCards, next as KanbanCard[], [id]),
    }));
  } else {
    applyOfferedChange(host, 'column-edit', { column: item, index }, () => ({
      columns: createChangeEntries(host.columns, next as KanbanColumn[], [id]),
    }));
  }
}

/** Saves or drops the open editor; `keepOpen` leaves a quick-add ready for the next card. */
export function closeEditor(
  host: KanbanHost,
  input: HTMLInputElement,
  save: boolean,
  keepOpen = false,
): void {
  const ui = getBoardUi(host);
  const editing = ui.editing;
  if (!editing) return;
  const title = input.value.trim();
  // A blank quick-add creates nothing and stays open for the title.
  if (keepOpen && save && !title && editing.kind === 'new-card') return;
  const again = keepOpen && save && title !== '' && editing.kind === 'new-card';
  if (again) input.value = '';
  else ui.editing = undefined;
  if (save && title) {
    if (editing.kind === 'new-card')
      createCard(host, title, editing.id, editing.laneId);
    else if (editing.kind === 'new-column') createColumn(host, title);
    else updateTitle(host, editing.kind, editing.id, title);
  }
  host.requestUpdate();
  if (!again && keepOpen && editing.kind === 'card')
    void focusCard(host, editing.id);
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
