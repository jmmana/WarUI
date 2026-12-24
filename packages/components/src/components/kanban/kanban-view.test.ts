import { afterEach, expect, it, vi } from 'vitest';
import { getMatchingBreakpoints } from './board-breakpoints.js';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const narrow = {
  name: 'narrow',
  maxWidth: 600,
  orientation: 'vertical',
  density: 'compact',
} as const;
const wide = {
  name: 'wide',
  minWidth: 600,
  maxWidth: 1100,
  columnWidthMode: 'fluid',
} as const;

const columns = Array.from({ length: 120 }, (_, at) => ({
  id: `c${at}`,
  title: `Stage ${at}`,
}));

/** Mounts a board and lets its start-up work finish. */
async function mount(options: Partial<WarKanban>): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, { columns: columns.slice(0, 3), ...options });
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return board;
}

/** Gives the board a container width and lets it react. */
async function resize(board: WarKanban, width: number): Promise<void> {
  vi.spyOn(board, 'getBoundingClientRect').mockReturnValue({
    width,
  } as DOMRect);
  board.requestUpdate();
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
}

const drawn = (board: WarKanban): string[] =>
  Array.from(
    board.shadowRoot!.querySelectorAll<HTMLElement>('.war-kanban-column'),
    (column) => column.dataset['columnId']!,
  );

it('matches by width and holds an active breakpoint for 8px', () => {
  const all = [narrow, wide];
  expect(getMatchingBreakpoints(all, 599)).toEqual([narrow]);
  expect(getMatchingBreakpoints(all, 600)).toEqual([wide]);
  expect(getMatchingBreakpoints(all, 605, new Set([narrow]))).toEqual(all);
  expect(getMatchingBreakpoints(all, 609, new Set([narrow]))).toEqual([wide]);
});

it('applies overrides once per crossing and restores the base options', async () => {
  const seen: unknown[] = [];
  const board = await mount({ density: 'spacious' });
  board.addEventListener('war-breakpoint-change', (event) => {
    seen.push((event as CustomEvent<unknown>).detail);
  });
  board.breakpoints = [narrow, wide];
  await resize(board, 500);
  expect([board.orientation, board.density]).toEqual(['vertical', 'compact']);
  expect(board.activeBreakpoint).toBe('narrow');
  await resize(board, 400);
  await resize(board, 800);
  expect([board.orientation, board.density]).toEqual([undefined, 'spacious']);
  expect(board.columnWidthMode).toBe('fluid');
  await resize(board, 1300);
  expect(board.columnWidthMode).toBe('fixed');
  expect(seen).toEqual([
    { previous: undefined, breakpoint: 'narrow' },
    { previous: 'narrow', breakpoint: 'wide' },
    { previous: 'wide', breakpoint: undefined },
  ]);
});

it('restores the base options when the breakpoints are removed', async () => {
  const board = await mount({ density: 'spacious' });
  board.breakpoints = [narrow];
  await resize(board, 500);
  board.breakpoints = undefined;
  await resize(board, 500);
  expect([board.density, board.activeBreakpoint]).toEqual([
    'spacious',
    undefined,
  ]);
});

it('keeps the focused card focused across a switch', async () => {
  const board = await mount({
    cards: [{ id: 'a', title: 'Alpha', columnId: 'c1' }],
    reorderable: true,
  });
  const card = board.shadowRoot!.querySelector<HTMLElement>('[data-card-id]')!;
  card.focus();
  board.breakpoints = [narrow];
  await resize(board, 500);
  expect(board.shadowRoot!.activeElement).toBe(card);
});

it('draws only the columns near the view and keeps the total width', async () => {
  const events: { columnIds: string[]; total: number }[] = [];
  const board = new WarKanban();
  board.addEventListener('war-rendered-columns-change', (event) => {
    events.push((event as CustomEvent<(typeof events)[number]>).detail);
  });
  Object.assign(board, { columns, virtualizeColumns: true, columnWidth: 200 });
  document.body.append(board);
  await vi.waitFor(() => expect(drawn(board).length).toBeGreaterThan(0));
  // 1024px of view holds 5 columns of 200px; 2 more are drawn past the edge.
  expect(drawn(board)).toEqual(columns.slice(0, 7).map((column) => column.id));
  const space = board.shadowRoot!.querySelector<HTMLElement>(
    '.war-kanban-column-space',
  )!;
  expect(space.style.flex).toBe(`0 0 ${113 * 200 + 112 * 12}px`);
  const first = board.shadowRoot!.querySelector('.war-kanban-column')!;
  expect(first.getAttribute('aria-setsize')).toBe('120');
  expect(first.getAttribute('aria-posinset')).toBe('1');
  expect(events.at(-1)!.total).toBe(120);
});

it('keeps pinned and focused columns, and scrolls to one that is not drawn', async () => {
  const board = await mount({
    columns,
    virtualizeColumns: true,
    columnWidth: 200,
    pinnedColumns: { c50: 'start' },
  });
  expect(drawn(board)[0]).toBe('c50');
  await board.scrollToColumn('c90', { focus: true });
  expect(drawn(board)).toContain('c90');
  expect(
    (board.shadowRoot!.activeElement as HTMLElement).dataset['columnId'],
  ).toBe('c90');
  board.requestUpdate();
  await board.updateComplete;
  expect(drawn(board)).toContain('c90');
});
