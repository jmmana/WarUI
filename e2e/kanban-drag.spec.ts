import { expect, test, type Page } from '@playwright/test';

interface Board extends HTMLElement {
  cards: readonly { id: string; columnId: string }[];
  updateComplete: Promise<boolean>;
}

/** Mounts a board with two columns on an empty page of the dev server. */
async function mount(page: Page): Promise<void> {
  await page.route('**/kanban-page.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><body></body></html>' }),
  );
  await page.goto('/kanban-page.html');
  await page.evaluate(async () => {
    const path = '/packages/components/dist/components/kanban/full.js';
    await import(/* @vite-ignore */ path);
    const board = document.createElement('war-kanban') as HTMLElement & Record<string, unknown>;
    Object.assign(board, {
      reorderable: true,
      columns: [
        { id: 'todo', title: 'To Do' },
        { id: 'doing', title: 'Doing' },
      ],
      cards: [
        { id: 'a', title: 'Alpha', columnId: 'todo' },
        { id: 'b', title: 'Beta', columnId: 'doing' },
      ],
    });
    document.body.append(board);
    await (board as unknown as Board).updateComplete;
  });
  await expect(page.locator('war-kanban [data-card-id="a"]')).toBeVisible();
}

/** Returns "id:column" of every card. */
const placed = (page: Page): Promise<string[]> =>
  page.locator('war-kanban').evaluate((board) => (board as Board).cards.map((card) => `${card.id}:${card.columnId}`));

/** Drags card `a` over the column "Doing" without releasing it. */
async function dragOver(page: Page): Promise<void> {
  const from = (await page.locator('war-kanban [data-card-id="a"]').boundingBox())!;
  const to = (await page.locator('war-kanban [data-card-id="b"]').boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height + 20, { steps: 12 });
}

test('KANB-A06-F02 drags a card into another column with the pointer', async ({ page }) => {
  await mount(page);
  await dragOver(page);
  await page.mouse.up();
  await expect.poll(async () => (await placed(page)).sort()).toEqual(['a:doing', 'b:doing']);
});

test('KANB-A06-F02 Escape cancels the drag and leaves the card', async ({ page }) => {
  await mount(page);
  await dragOver(page);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect(await placed(page)).toEqual(['a:todo', 'b:doing']);
});
