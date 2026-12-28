import { expect, test, type Page } from '@playwright/test';

/** Options people save that change where the columns and cards are. */
const cases: Record<string, Record<string, unknown>> = {
  default: {},
  'saved widths': { columnWidths: { todo: 340, done: 180 } },
  'fixed mode without a width': { columnWidth: undefined },
  'fluid with limits': {
    columnWidthMode: 'fluid',
    columnMinWidth: 260,
    columnMaxWidth: 300,
  },
  'a pinned column': { pinnedColumns: { done: 'start' } },
  'compact density': { density: 'compact' },
  'a column header template': { header: true },
};

/** Mounts a board while its board code is held back; returns what lets it in. */
async function mount(
  page: Page,
  options: Record<string, unknown>,
): Promise<() => void> {
  let release = (): void => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/kanban/features/board.js*', async (route) => {
    await held;
    await route.continue();
  });
  await page.route('**/kanban-page.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><body></body></html>',
    }),
  );
  await page.goto('/kanban-page.html');
  await page.evaluate(async (options) => {
    const path = '/packages/components/dist/components/kanban/war-kanban.js';
    await import(/* @vite-ignore */ path);
    const board = document.createElement('war-kanban') as HTMLElement &
      Record<string, unknown>;
    const { header, ...rest } = options;
    if (header)
      board.columnHeaderTemplate = (context: { column: { title: string } }) => {
        const title = document.createElement('h3');
        title.textContent = `${context.column.title}!`;
        return title;
      };
    Object.assign(board, rest, {
      columns: [
        { id: 'todo', title: 'To Do' },
        { id: 'done', title: 'Done' },
      ],
      cards: [
        { id: 'a', title: 'Alpha', columnId: 'todo' },
        { id: 'b', title: 'Beta', columnId: 'done' },
      ],
    });
    document.body.append(board);
  }, options);
  return release;
}

/** The boxes of the drawn columns and cards, by id. */
const read = (page: Page): Promise<Record<string, string>> =>
  page.locator('war-kanban').evaluate((board) =>
    Object.fromEntries(
      Array.from(
        board.shadowRoot!.querySelectorAll<HTMLElement>(
          '.war-kanban-column, [data-card-id]',
        ),
        (node) => {
          const box = node.getBoundingClientRect();
          return [
            node.dataset['cardId'] ?? node.dataset['columnId']!,
            [box.x, box.y, box.width, box.height].map(Math.round).join(),
          ];
        },
      ),
    ),
  );

for (const [name, options] of Object.entries(cases))
  test(`moves nothing when the board code arrives: ${name}`, async ({
    page,
  }) => {
    const release = await mount(page, options);
    // Pinned boards wait for the board code: nothing is drawn out of order.
    const isDrawn = name !== 'a pinned column';
    await page.waitForTimeout(200);
    const boxes = await read(page);
    expect(Object.keys(boxes)).toHaveLength(isDrawn ? 4 : 0);
    const first = isDrawn
      ? await page.locator('war-kanban [data-card-id="a"]').elementHandle()
      : undefined;
    release();
    await expect(page.locator('war-kanban section[id]')).toHaveCount(2);
    await page.waitForTimeout(300);
    if (!isDrawn) return;
    expect(await read(page)).toEqual(boxes);
    expect(
      await page
        .locator('war-kanban [data-card-id="a"]')
        .evaluate((node, before) => node === before, first),
    ).toBe(true);
  });
