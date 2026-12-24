import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** The themes the library ships. */
const themes = ['light', 'dark', 'high-contrast'];

/** Mounts a board whose column is short enough to scroll. */
async function mount(
  page: Page,
  attributes: Record<string, string>,
): Promise<void> {
  await page.route('**/kanban-page.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><html lang="en"><head><link rel="stylesheet" href="/packages/themes/dist/tokens.css"></head><body></body></html>',
    }),
  );
  await page.goto('/kanban-page.html');
  await page.evaluate(async (set) => {
    for (const [name, value] of Object.entries(set))
      document.documentElement.setAttribute(name, value);
    await import(
      /* @vite-ignore */ '/packages/components/dist/components/kanban/full.js' as string
    );
    const board = document.createElement('war-kanban');
    Object.assign(board, {
      reorderable: true,
      columns: [{ id: 'todo', title: 'To Do' }],
      cards: Array.from({ length: 30 }, (_, at) => ({
        id: `c${at}`,
        title: `Card ${at}`,
        columnId: 'todo',
      })),
    });
    board.style.blockSize = '20rem';
    document.body.append(board);
  }, attributes);
  await expect(page.locator('war-kanban [data-card-id="c0"]')).toBeVisible();
}

/** Focuses a card with the keyboard and measures its ring against what is around it. */
async function measureRing(
  page: Page,
): Promise<{ width: number; offset: number; contrast: number; color: string }> {
  await page.locator('war-kanban [data-card-id="c0"]').focus();
  for (let at = 0; at < 12; at += 1) await page.keyboard.press('ArrowDown');
  return page.locator('war-kanban [data-card-id="c12"]').evaluate((card) => {
    const paint = document
      .createElement('canvas')
      .getContext('2d', { willReadFrequently: true })!;
    const read = (color: string): number[] => {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      return [...paint.getImageData(0, 0, 1, 1).data];
    };
    const light = (color: string): number => {
      const [r, g, b] = read(color)
        .slice(0, 3)
        .map((part) => {
          const value = part / 255;
          return value <= 0.04045
            ? value / 12.92
            : ((value + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const style = getComputedStyle(card);
    const [high, low] = [
      light(style.outlineColor),
      light(style.backgroundColor),
    ].sort((a, b) => b - a);
    return {
      width: parseFloat(style.outlineWidth),
      offset: parseFloat(style.outlineOffset),
      contrast: (high! + 0.05) / (low! + 0.05),
      color: style.outlineColor,
    };
  });
}

/** True when nothing covers the focused card and it is inside its list. */
const isUncovered = (page: Page): Promise<boolean> =>
  page.locator('war-kanban').evaluate((board) => {
    const root = board.shadowRoot!;
    const card = root.activeElement as HTMLElement;
    const box = card.getBoundingClientRect();
    const list = card.parentElement!.getBoundingClientRect();
    const corners = [
      [box.left + 3, box.top + 3],
      [box.right - 3, box.bottom - 3],
    ];
    return (
      box.top >= list.top - 1 &&
      box.bottom <= list.bottom + 1 &&
      corners.every(([x, y]) => card.contains(root.elementFromPoint(x!, y!)))
    );
  });

for (const theme of themes)
  test(`KANB-A07-F05 the focus ring is visible and not covered in the ${theme} theme`, async ({
    page,
  }) => {
    await mount(page, { 'data-war-theme': theme });
    const ring = await measureRing(page);
    expect(ring.width).toBeGreaterThanOrEqual(2);
    expect(ring.offset).toBeLessThanOrEqual(-ring.width);
    expect(ring.contrast).toBeGreaterThanOrEqual(3);
    expect(await isUncovered(page)).toBe(true);
  });

test('KANB-A07-F05 the ring takes a system colour in forced colours', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'forced colours are emulated in Chromium',
  );
  await page.emulateMedia({ forcedColors: 'active' });
  await mount(page, {});
  const ring = await measureRing(page);
  const highlight = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('span'));
    probe.style.color = 'Highlight';
    return getComputedStyle(probe).color;
  });
  expect(ring.color).toBe(highlight);
});

test('KANB-A07-F05 the ring tokens apply', async ({ page }) => {
  await mount(page, {
    style:
      '--war-kanban-focus-ring-width: 4px; --war-kanban-focus-ring-color: rgb(0, 100, 0)',
  });
  const ring = await measureRing(page);
  expect(ring.width).toBe(4);
  expect(ring.color).toBe('rgb(0, 100, 0)');
});

test('KANB-A07-F24 grid semantics pass axe', async ({ page }) => {
  await mount(page, {});
  await page.locator('war-kanban').evaluate((board) => {
    Object.assign(board, {
      keyboard: { semantics: 'grid' },
      selectionMode: 'multiple',
    });
  });
  await expect(page.locator('war-kanban [role="grid"]')).toBeVisible();
  const results = await new AxeBuilder({ page })
    .setLegacyMode()
    .include('war-kanban')
    .analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});
