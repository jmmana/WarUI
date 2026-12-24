import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders grouped cards and supports live structure changes and column focus', async ({
  page,
  browserName,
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
  const scan = new AxeBuilder({ page }).setLegacyMode().include('war-kanban');
  // Firefox crashes the page in this one rule after the column changes above (#1829).
  // Reduced by running axe 4.14.1 rule by rule on Playwright 1.65.1 (Firefox 1572):
  // `aria-allowed-role` alone crashes. Every other rule still runs.
  if (browserName === 'firefox') scan.disableRules(['aria-allowed-role']);
  expect((await scan.analyze()).violations).toEqual([]);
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

test('applies fluid bounds as the viewport changes', async ({ page }) => {
  await page.goto('/components/kanban/KANB-A01-F04/');
  const column = page.getByRole('group', { name: 'To Do' });
  const width = async () => (await column.boundingBox())?.width;
  await page.getByLabel('Panel width (px)').fill('320');
  await expect.poll(width).toBe(200);
  // The docs layout leaves the board about 574 px, so three columns get about 191 px each:
  // the maximum has to be below that to take effect.
  await page.getByLabel('Minimum width').fill('100');
  await page.getByLabel('Maximum width').fill('150');
  await page.getByLabel('Panel width (px)').fill('780');
  await expect.poll(width).toBe(150);
  await page.getByLabel('Minimum width').fill('170');
  await expect.poll(width).toBe(170);
  await page.getByLabel('Show computed widths').check();
  await expect(
    page.getByRole('status', { name: 'Computed widths' }),
  ).toContainText('170 px');
});

test('preserves fixed overrides while resizing the fluid columns', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F05/');
  const ideas = page.getByRole('group', { name: 'Ideas' });
  const done = page.getByRole('group', { name: 'Done' });
  await expect.poll(async () => (await ideas.boundingBox())?.width).toBe(180);
  await page.getByLabel('Panel width (px)').fill('420');
  await expect.poll(async () => (await ideas.boundingBox())?.width).toBe(180);
  await expect
    .poll(async () => (await done.boundingBox())?.width)
    .toBeCloseTo(320, 1);
  await page.getByLabel('Ideas width or weight').fill('150');
  await expect.poll(async () => (await ideas.boundingBox())?.width).toBe(150);
});

test('shows the toolbar above the scroller and keeps it aligned horizontally', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F06/');
  const board = page.getByRole('region', { name: 'Kanban board' });
  const search = page.getByRole('searchbox', { name: 'Filter cards' });
  const add = page.getByRole('button', { name: 'Add column' });
  await search.focus();
  await page.keyboard.press('Tab');
  await expect(add).toBeFocused();
  const before = await search.boundingBox();
  await board.evaluate((element) => {
    element.scrollLeft = 400;
  });
  expect((await search.boundingBox())?.x).toBe(before?.x);
  await add.click();
  await expect(board.getByRole('group', { name: 'Column 7' })).toBeVisible();
  await page.getByLabel('Sticky header').check();
  const header = page.locator('war-kanban').locator('[part="header"]');
  const stickyOffset = await header.evaluate((element) => {
    const panel = element.getRootNode();
    if (!(panel instanceof ShadowRoot) || !panel.host.parentElement)
      return Infinity;
    const viewport = panel.host.parentElement;
    viewport.scrollTop = 30;
    if (viewport.scrollTop === 0) return Infinity;
    return (
      element.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    );
  });
  expect(Math.abs(stickyOffset)).toBeLessThan(1);
  await page.getByLabel('Show board header').uncheck();
  await expect(search).toHaveCount(0);
});

test('updates footer totals and opts in to announcements', async ({ page }) => {
  await page.goto('/components/kanban/KANB-A01-F07/');
  const footer = page.locator('war-kanban').locator('[part="footer"]');
  await expect(footer).toContainText('Total: 9 cards');
  await page.getByRole('button', { name: 'Add a card' }).click();
  await expect(footer).toContainText('Total: 10 cards');
  await expect(footer).toHaveCSS('position', 'sticky');
  const initial = await footer.boundingBox();
  await page.locator('war-kanban').evaluate((element) => {
    element.parentElement?.scrollTo(0, 30);
  });
  // Sub-pixel layout differences (fractional line heights) are not a sticky failure.
  expect(
    Math.abs(((await footer.boundingBox())?.y ?? 0) - (initial?.y ?? 0)),
  ).toBeLessThan(1);
  await page.getByLabel('Announce footer updates').check();
  await expect(footer).toHaveAttribute('aria-live', 'polite');
  await page.getByLabel('Show board footer').uncheck();
  await expect(footer).toHaveCount(0);
});

test('supports per-column template overrides and live accessible counts', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F08/');
  await expect(
    page.getByRole('heading', { name: 'Review queue (0)' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Add card to Review' }).click();
  const group = page.getByRole('group', { name: 'Review, 1 card' });
  await expect(
    group.getByRole('heading', { name: 'Review queue (1)' }),
  ).toBeVisible();
  await expect(group.getByRole('listitem')).toHaveText('New task 1');
  await page.getByLabel('Custom column headers').uncheck();
  await expect(
    page.getByRole('heading', { name: 'Review, 0 cards' }),
  ).toBeVisible();
});

test('switches fixed, auto, capped and fill-parent sizing', async ({
  page,
}) => {
  await page.goto('/components/kanban/KANB-A01-F09/');
  const board = page.getByRole('region', { name: 'Kanban board' });
  const height = async () => (await board.boundingBox())?.height;
  await expect.poll(height).toBeCloseTo(480, 1);
  await expect(board).toHaveAttribute('tabindex', '0');
  await page.getByLabel('Height mode').selectOption('auto');
  await expect.poll(height).toBeGreaterThan(480);
  expect(
    await board.evaluate(
      (element) => element.scrollHeight - element.clientHeight,
    ),
  ).toBe(0);
  await page.getByLabel('Maximum height (px, 0 for none)').fill('300');
  await expect.poll(height).toBeCloseTo(300, 1);
  await page.getByLabel('Maximum height (px, 0 for none)').fill('0');
  await page.getByLabel('Height mode').selectOption('fill-parent');
  await expect.poll(height).toBeCloseTo(360, 0);
});
