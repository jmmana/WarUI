import { expect, test } from '@playwright/test';

test('reports changes made after the first render, before the board code arrives', async ({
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
  const early = await page.evaluate(async () => {
    const path = '/packages/components/dist/components/kanban/war-kanban.js';
    await import(/* @vite-ignore */ path);
    const board = document.createElement('war-kanban') as HTMLElement &
      Record<string, unknown>;
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    for (const name of [
      'density-change',
      'layout-change',
      'orientation-change',
    ])
      board.addEventListener(`war-${name}`, (event) =>
        seen.push(`${name} ${JSON.stringify((event as CustomEvent).detail)}`),
      );
    const ready = new Promise((resolve) =>
      board.addEventListener('war-board-ready', resolve, { once: true }),
    );
    Object.assign(board, {
      columns: [{ id: 'todo', title: 'To Do' }],
      cards: [{ id: 'a', title: 'Alpha', columnId: 'todo' }],
      density: 'comfortable',
    });
    document.body.append(board);
    await ready;
    board.density = 'compact';
    board.columnWidth = 320;
    board.orientation = 'vertical';
    await new Promise((resolve) => setTimeout(resolve, 100));
    return board.shadowRoot!.querySelector('[data-card-id]') === null;
  });
  expect(early, 'the board code must still be held').toBe(true);
  release();
  await expect(page.locator('war-kanban [data-card-id="a"]')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as unknown as { seen: string[] }).seen.slice().sort(),
      ),
    )
    .toEqual([
      'density-change {"previous":"comfortable","density":"compact"}',
      'layout-change {"reason":"columnWidth","value":320}',
      'orientation-change {"previous":"horizontal","orientation":"vertical"}',
    ]);
});
