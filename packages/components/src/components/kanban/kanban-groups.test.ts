import { afterEach, expect, it, vi } from 'vitest';
import { getColumnPath } from './board-groups.js';
import { getKanbanHost } from './kanban-host.js';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const columns = [
  { id: 'todo', title: 'To Do' },
  {
    id: 'dev',
    title: 'Development',
    children: [
      { id: 'doing', title: 'Doing', collapsed: true },
      { id: 'review', title: 'Review' },
    ],
  },
];
const cards = [
  { id: 'a', title: 'Alpha', columnId: 'doing' },
  { id: 'b', title: 'Beta', columnId: 'review' },
  { id: 'c', title: 'Parent', columnId: 'dev' },
];

/** Mounts a board with a group of two sub-columns. */
async function mount(options: Partial<WarKanban> = {}): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, { columns, cards, collapsible: true, ...options });
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return board;
}

const all = (board: WarKanban, selector: string): HTMLElement[] =>
  Array.from(board.shadowRoot!.querySelectorAll<HTMLElement>(selector));
const ids = (board: WarKanban, selector: string): (string | undefined)[] =>
  all(board, selector).map((element) => element.dataset['columnId']);

it('nests sub-columns under one header that counts their cards', async () => {
  const board = await mount({ editable: true, reorderable: true });
  const [group] = all(board, '.war-kanban-group');
  expect(group!.getAttribute('role')).toBe('group');
  const heading = group!.getAttribute('aria-labelledby')!;
  expect(
    board.shadowRoot!.getElementById(heading)!.textContent.trim(),
  ).toBe('Development');
  expect(ids(board, '.war-kanban-group .war-kanban-column')).toEqual([
    'doing',
    'review',
  ]);
  expect(group!.querySelector('.war-kanban-count')!.textContent).toContain('2');
  // The card keyed to the parent is in no column.
  expect(all(board, '[data-card-id="c"]')).toHaveLength(0);
  expect(all(board, '[data-action="delete-column"]')).toHaveLength(0);
  expect(getColumnPath(getKanbanHost(board), 'review')).toEqual([
    'Development',
    'Review',
  ]);
});

it('draws the group header from the template', async () => {
  const board = await mount({
    groupHeaderTemplate: ({ column, cardCount }) => {
      const element = document.createElement('strong');
      element.textContent = `${column.title} ${cardCount}`;
      return element;
    },
  });
  expect(
    all(board, '.war-kanban-group-header strong')[0]!.textContent,
  ).toBe('Development 2');
});

it('refuses levels deeper than maxNestingDepth, warning in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarKanban.development = true;
  const board = await mount({ maxNestingDepth: 1 });
  WarKanban.development = false;
  expect(ids(board, '.war-kanban-column')).toEqual(['todo', 'dev']);
  expect(all(board, '[data-card-id="c"]')).toHaveLength(1);
  expect(warn).toHaveBeenCalledWith(
    'WarKanban: sub-columns deeper than maxNestingDepth',
    'dev',
  );
});

it('collapses a group into one rail and keeps the state of its children', async () => {
  const board = await mount();
  expect(board.collapsedColumnIds).toEqual(['doing']);
  const button = () =>
    all(board, '[data-column-id="dev"] [data-action="toggle-column"]')[0]!;
  expect(button().getAttribute('aria-expanded')).toBe('true');
  expect(button().getAttribute('aria-controls')).toBe(
    'war-kanban-column-doing war-kanban-column-review',
  );
  button().focus();
  button().click();
  await board.updateComplete;
  expect(all(board, '.war-kanban-group')).toHaveLength(0);
  expect(ids(board, '.war-kanban-column')).toEqual(['todo', 'dev']);
  expect(button().getAttribute('aria-expanded')).toBe('false');
  expect(
    all(board, '[data-column-id="dev"] .war-kanban-count')[0]!.textContent,
  ).toContain('2');
  await vi.waitFor(() =>
    expect(board.shadowRoot!.activeElement).toBe(button()),
  );
  board.expandColumn('dev');
  await board.updateComplete;
  expect(board.collapsedColumnIds).toEqual(['doing']);
});

it('expands the group of a sub-column it scrolls to', async () => {
  const board = await mount({ collapsedColumnIds: ['dev'] });
  await board.scrollToColumn('review', { expand: true, focus: true });
  expect(board.collapsedColumnIds).not.toContain('dev');
  expect(
    (board.shadowRoot!.activeElement as HTMLElement).dataset['columnId'],
  ).toBe('review');
});

it('pins a column beside the groups, but not one inside them', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarKanban.development = true;
  const board = await mount({
    pinnedColumns: { review: 'start', todo: 'end' },
    collapsedColumnIds: [],
  });
  WarKanban.development = false;
  expect(
    all(board, '[data-pinned]').map((element) => element.dataset['columnId']),
  ).toEqual(['todo']);
  expect(warn).toHaveBeenCalledWith(
    'WarKanban: a column in a group cannot be pinned',
    'review',
  );
});
