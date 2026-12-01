import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders grouped cards and supports live structure changes and column focus', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F01/');
  const board = page.getByRole('region', { name: 'Kanban board' });
  const columns = board.getByRole('group');
  await expect(columns).toHaveCount(3);
  await expect(
    board.getByRole('group', { name: 'To Do' }).getByRole('listitem'),
  ).toHaveCount(4);
  await expect(
    board.getByRole('group', { name: 'In Progress' }).getByRole('listitem'),
  ).toHaveCount(2);
  await expect(
    board.getByRole('group', { name: 'Done' }).getByRole('listitem'),
  ).toHaveCount(3);
  await columns.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(columns.nth(1)).toBeFocused();
  await page.getByRole('button', { name: 'Add column' }).click();
  await expect(columns).toHaveCount(4);
  await page.getByRole('button', { name: 'Remove last column' }).click();
  await expect(columns).toHaveCount(3);
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await expect(columns).toHaveCount(3);
  expect(
    (await new AxeBuilder({ page }).include('war-kanban').analyze()).violations,
  ).toEqual([]);
});

test('uses the fixed width as the board overflows', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 760 });
  await page.goto('/components/kanban/KANB-A01-F02/');
  const board = page.getByRole('region', { name: 'Kanban board' });
  const column = board.getByRole('group', { name: 'To Do' });
  for (const width of [280, 160, 480]) {
    await page.getByLabel('Column width (px)').fill(String(width));
    await expect
      .poll(async () => (await column.boundingBox())?.width)
      .toBe(width);
  }
  expect(
    await board.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
  ).toBe(true);
});

test('distributes fluid width by column weight and switches to fixed width', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F03/');
  const board = page.getByRole('region', { name: 'Kanban board' });
  const first = board.getByRole('group', { name: 'To Do' });
  const second = board.getByRole('group', { name: 'In Progress' });
  const ratio = async () => {
    const a = await first.boundingBox();
    const b = await second.boundingBox();
    return a && b ? (b.width / a.width).toFixed(1) : null;
  };
  await expect.poll(ratio).toBe('2.0');
  await page.getByLabel('In Progress weight').fill('3');
  await expect.poll(ratio).toBe('3.0');
  await page.getByLabel('Panel width (px)').fill('360');
  await expect.poll(ratio).toBe('3.0');
  await page.getByLabel('Width mode').selectOption('fixed');
  await expect.poll(async () => (await first.boundingBox())?.width).toBe(272);
});
