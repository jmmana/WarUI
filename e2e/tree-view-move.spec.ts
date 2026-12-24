import { expect, test, type Locator, type Page } from '@playwright/test';

/** TREE-A22-F25: with a single pointer only, no drag and no keyboard. */
const open = async (page: Page) => {
  await page.goto('/e2e/fixtures/tree-view-move.html');
  const tree = page.locator('war-tree-view');
  await expect(tree.getByRole('treeitem')).toHaveCount(4);
  await expect(tree.getByRole('button', { name: 'Move' })).toBeVisible();
  return {
    events: page.getByRole('status', { name: 'Events' }),
    node: (key: string) => tree.locator(`.row[data-key="${key}"]`),
    button: (name: string) => tree.getByRole('button', { name, exact: true }),
  };
};

/** Presses on a target, slides away and releases somewhere else. */
const slideOff = async (page: Page, target: Locator) => {
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 400);
  await page.mouse.up();
};

test('TREE-A22-F25 moves a node with taps: node, Move, target, place', async ({
  page,
}) => {
  const { events, node, button } = await open(page);
  await node('main').click();
  await button('Move').click();
  await node('docs').click();
  await button('Inside').click();
  await expect(events).toHaveText('selected main;moved main to docs at 1;');
  await expect(node('main')).toHaveAttribute('aria-level', '2');
});

test('TREE-A22-F25 press, slide off and release does nothing', async ({
  page,
}) => {
  const { events, node, button } = await open(page);
  await slideOff(page, node('main'));
  await expect(events).toHaveText('');

  await node('main').click();
  await slideOff(page, button('Move'));
  await expect(button('Cancel')).toHaveCount(0);

  await button('Move').click();
  await node('docs').click();
  await slideOff(page, button('Inside'));
  await expect(events).toHaveText('selected main;');
  await expect(button('Cancel')).toBeVisible();
});
