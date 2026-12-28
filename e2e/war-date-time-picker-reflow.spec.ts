import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Opens a popup picker on a page of its own. */
async function open(page: Page, props: Record<string, unknown> = {}) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      Object.assign(el, {
        mode: 'date',
        lang: 'en-US',
        label: 'Departure',
        defaultValue: '2024-05-15',
        ...(options as object),
      });
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [PICKER, props] as const,
  );
  await page.locator('war-date-time-picker [part=trigger]').click();
  await expect(page.locator('war-date-time-picker [part=title]')).toBeVisible();
}

/** The buttons of the popup smaller than 24 by 24 CSS pixels. */
function smallTargets(page: Page) {
  return page.evaluate(() => {
    const root = document.querySelector('war-date-time-picker')!.shadowRoot!;
    const buttons = root.querySelectorAll(
      '[part=popup] button, [part=sheet] button',
    );
    return [...buttons]
      .map((b) => ({ b, box: b.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && (box.width < 24 || box.height < 24))
      .map(
        ({ b, box }) =>
          `${b.getAttribute('part') ?? b.className} ${Math.round(box.width)}x${Math.round(box.height)}`,
      );
  });
}

for (const density of ['compact', 'comfortable']) {
  test(`DATE-A16-F21 every popup button is 24 by 24 (${density})`, async ({
    page,
  }) => {
    await open(page, { density, showWeekNumbers: true });
    expect(await smallTargets(page)).toEqual([]);
  });
}

test('DATE-A16-F26 at 320px the popup needs no sideways scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await open(page);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('DATE-A16-F26 wider text spacing cuts no day', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const root = document.querySelector('war-date-time-picker')!.shadowRoot!;
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(
      '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
    );
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  });
  const cut = await page.evaluate(() => {
    const root = document.querySelector('war-date-time-picker')!.shadowRoot!;
    return [...root.querySelectorAll<HTMLElement>('[data-cell]')]
      .filter((c) => c.scrollWidth > c.clientWidth + 1)
      .map((c) => c.textContent.trim());
  });
  expect(cut).toEqual([]);
});
