import { html } from 'lit';
import { afterEach, expect, it } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

const columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'done', title: 'Done' },
];
const cards = [{ id: 'a', title: 'Alpha', columnId: 'todo' }];

/** Mounts a board, recording the details of the named events. */
async function mount(options: Partial<WarKanban> = {}, names: string[] = []) {
  const board = new WarKanban();
  const seen: [string, Record<string, unknown>][] = [];
  for (const name of names)
    board.addEventListener(`war-${name}`, (event) =>
      seen.push([name, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  Object.assign(board, { columns, cards, ...options });
  document.body.append(board);
  await board.updateComplete;
  return { board, seen };
}

const find = <T extends Element = HTMLElement>(
  board: WarKanban,
  selector: string,
): T => board.shadowRoot!.querySelector<T>(selector)!;

it('reports scrolls with their source and scrolls when scrollLeft is set', async () => {
  const { board, seen } = await mount({}, ['scroll']);
  const region = find(board, '[part="board"]');
  board.scrollLeft = 40;
  expect(region.scrollLeft).toBe(40);
  expect(board.scrollLeft).toBe(40);
  region.dispatchEvent(new Event('scroll'));
  region.dispatchEvent(new Event('scroll'));
  expect(seen.map(([, detail]) => detail['source'])).toEqual(['api', 'user']);
  expect(seen[0]![1]).toMatchObject({ scrollLeft: 40, scrollTop: 0 });
});

it('turns a wheel over the board sideways, but not over a list that can scroll', async () => {
  const { board } = await mount({ wheelScrollHorizontal: true });
  const region = find(board, '[part="board"]');
  const wheel = (target: Element): boolean =>
    !target.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 30, bubbles: true, cancelable: true }),
    );
  const list = find(board, '[data-column="todo"]');
  Object.defineProperties(list, {
    clientHeight: { value: 100 },
    scrollHeight: { value: 500 },
  });
  expect(wheel(list)).toBe(false);
  expect(wheel(region)).toBe(true);
  expect(region.scrollLeft).toBe(30);
});

it('reports column scrolls only when columns scroll on their own', async () => {
  const { board, seen } = await mount({}, ['column-scroll']);
  const list = find(board, '[data-column="todo"]');
  list.dispatchEvent(new Event('scroll'));
  board.scrollMode = 'board';
  await board.updateComplete;
  list.dispatchEvent(new Event('scroll'));
  expect(seen).toHaveLength(1);
  expect(seen[0]![1]).toMatchObject({ columnId: 'todo' });
  expect(board.getAttribute('scroll-mode')).toBe('board');
});

it('shows the empty board only for the reason the mode asks, with the header', async () => {
  const { board } = await mount({
    cards: [],
    showHeader: true,
    headerTemplate: () => html`Title`,
  });
  expect(board.shadowRoot!.querySelector('.war-kanban-state')).toBeNull();
  board.emptyBoardMode = 'noCards';
  await board.updateComplete;
  expect(find(board, '.war-kanban-state[role="status"]').textContent).toContain(
    'No cards',
  );
  expect(find(board, '[part="header"]').textContent).toContain('Title');
  board.emptyBoardTemplate = ({ reason }) =>
    reason as unknown as ReturnType<
      NonNullable<WarKanban['emptyBoardTemplate']>
    >;
  await board.updateComplete;
  expect(find(board, '.war-kanban-state').textContent).toContain('noCards');
  board.loading = true;
  await board.updateComplete;
  expect(board.shadowRoot!.querySelector('.war-kanban-state')).toBeNull();
});

it('takes the empty-board text', async () => {
  const { board } = await mount({ columns: [], emptyBoardText: 'Nada aún' });
  expect(find(board, '.war-kanban-state').textContent).toContain('Nada aún');
});

it('draws a placeholder per column, described but not counted', async () => {
  const { board } = await mount({
    emptyColumnText: 'Nothing here yet',
    columnMinBodyHeight: 120,
    showColumnCount: true,
  });
  const column = find(board, '[data-column-id="done"]');
  const placeholder = column.querySelector('.war-kanban-none')!;
  expect(placeholder.textContent.trim()).toBe('Nothing here yet');
  expect(column.getAttribute('aria-describedby')).toBe(placeholder.id);
  expect(column.querySelector('.war-kanban-count')!.textContent).toContain('0');
  expect(
    find(board, '[part="board"]').style.getPropertyValue('--_kanban-min-body'),
  ).toBe('120px');
  board.columns = [
    columns[0]!,
    { ...columns[1]!, emptyTemplate: () => 'Own' as never },
  ];
  board.emptyColumnTemplate = () => 'Board' as never;
  await board.updateComplete;
  expect(
    find(board, '[data-column-id="done"] .war-kanban-none').textContent.trim(),
  ).toBe('Own');
});

it('reports a density change with both values, not the first one', async () => {
  const { board, seen } = await mount({ density: 'compact' }, [
    'density-change',
  ]);
  expect(seen).toHaveLength(0);
  board.density = 'spacious';
  await board.updateComplete;
  expect(seen[0]![1]).toEqual({ previous: 'compact', density: 'spacious' });
  expect(board.getAttribute('density')).toBe('spacious');
});

it('sets the scroll position a column asks for, once', async () => {
  const { board } = await mount();
  board.columns = [{ ...columns[0]!, scrollTop: 50 }, columns[1]!];
  await board.updateComplete;
  const list = find(board, '[data-column="todo"]');
  expect(list.scrollTop).toBe(50);
  list.scrollTop = 10;
  board.refresh();
  await board.updateComplete;
  expect(list.scrollTop).toBe(10);
});
