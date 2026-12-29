import { expect, test, type Page } from '@playwright/test';

interface State {
  events: string[];
}

/** Mounts a board with two lanes, the second collapsed, and its API. */
async function mount(page: Page): Promise<void> {
  await page.route('**/kanban-page.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><body></body></html>',
    }),
  );
  await page.goto('/kanban-page.html');
  await page.evaluate(async () => {
    const base = '/packages/components/dist/components/kanban/';
    await import(/* @vite-ignore */ `${base}full.js`);
    const { getKanbanApi } = await import(
      /* @vite-ignore */ `${base}kanban-api.js`
    );
    const board = document.createElement('war-kanban') as HTMLElement &
      Record<string, unknown>;
    Object.assign(board, {
      reorderable: true,
      editable: true,
      swimlaneField: 'team',
      columns: [
        { id: 'todo', title: 'To Do' },
        { id: 'doing', title: 'Doing' },
      ],
      cards: [
        { id: 'a', title: 'Alpha', columnId: 'todo', team: 'One' },
        { id: 'b', title: 'Beta', columnId: 'doing', team: 'One' },
        { id: 'c', title: 'Gamma', columnId: 'todo', team: 'Two' },
      ],
    });
    document.body.append(board);
    const api = await getKanbanApi(board, { expandOnHover: 200 });
    await api.whenReady();
    const events: string[] = [];
    (window as unknown as State).events = events;
    for (const type of ['dragStart', 'dragOver', 'dragEnd', 'laneExpanded'])
      api.on(type, (event: { detail: { result?: string } }) =>
        events.push(
          type === 'dragEnd' ? `dragEnd:${event.detail.result}` : type,
        ),
      );
    api.on(
      'beforeCardDelete',
      (event: { waitUntil(result: Promise<boolean>): void }) =>
        event.waitUntil(
          new Promise((resolve) => setTimeout(() => resolve(false), 100)),
        ),
    );
    await api.collapseLane('Two');
    events.length = 0;
  });
}

const readEvents = (page: Page): Promise<string[]> =>
  page.evaluate(() => (window as unknown as State).events);

/** Picks card `a` up and keeps the pointer on the given element. */
async function dragTo(page: Page, selector: string): Promise<void> {
  const from = (await page
    .locator('war-kanban [data-card-id="a"]')
    .boundingBox())!;
  const to = (await page.locator(`war-kanban ${selector}`).boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
    steps: 12,
  });
}

test('KANB-A18-F09 a pointer drag reports its lifecycle', async ({ page }) => {
  await mount(page);
  await dragTo(page, '[data-card-id="b"]');
  await page.mouse.up();
  await expect.poll(() => readEvents(page)).toContain('dragEnd:moved');
  const events = await readEvents(page);
  expect(events[0]).toBe('dragStart');
  expect(events).toContain('dragOver');
});

test('KANB-A18-F12 a dragged card opens a collapsed lane', async ({ page }) => {
  await mount(page);
  const lane = page.locator('war-kanban [data-lane-id="Two"]');
  await dragTo(page, '[data-lane-id="Two"]');
  await expect(lane).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect.poll(() => readEvents(page)).toContain('dragEnd:cancelled');
  expect(await readEvents(page)).toContain('laneExpanded');
});

test('KANB-A18-F07 a refused delete gives the button its focus back', async ({
  page,
}) => {
  await mount(page);
  const button = page.locator(
    'war-kanban [data-card-id="a"] [data-action="delete-card"]',
  );
  await button.click();
  await expect(page.locator('war-kanban [data-card-id="a"]')).toHaveAttribute(
    'aria-busy',
    'true',
  );
  await expect(button).toBeFocused();
});
