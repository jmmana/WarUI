import { expect, test } from '@playwright/test';

test('draws columns and cards at once and keeps their nodes when the board code arrives', async ({
  page,
}) => {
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
  await page.evaluate(async () => {
    const path = '/packages/components/dist/components/kanban/war-kanban.js';
    await import(/* @vite-ignore */ path);
    const board = document.createElement('war-kanban') as HTMLElement &
      Record<string, unknown>;
    Object.assign(board, {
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
  });
  const drawn = page.locator('war-kanban [data-column-id], [data-card-id]');
  await expect(drawn).toHaveCount(4);
  const read = (): Promise<string> =>
    page.locator('war-kanban').evaluate((board) =>
      JSON.stringify(
        Array.from(
          board.shadowRoot!.querySelectorAll(
            '.war-kanban-column, [data-card-id]',
          ),
          (node) => {
            const box = node.getBoundingClientRect();
            return [box.x, box.y, box.width, box.height].map(Math.round);
          },
        ),
      ),
    );
  const boxes = await read();
  const first = await page
    .locator('war-kanban [data-card-id="a"]')
    .elementHandle();
  release();
  await expect(page.locator('war-kanban section[id]')).toHaveCount(2);
  expect(
    await page
      .locator('war-kanban [data-card-id="a"]')
      .evaluate((node, before) => node === before, first),
  ).toBe(true);
  expect(await read(), 'no layout shift').toBe(boxes);
});
