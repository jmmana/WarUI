import { expect, test, type Page } from '@playwright/test';

const PLUGIN = '/packages/components/src/components/date-time-picker/time-panel-plugin.ts';

/** A picker showing the 24-hour clock dial, after a button to tab from. */
async function mount(page: Page, mode: 'time' | 'datetime') {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, kind]) => {
      const plugin = (await import(/* @vite-ignore */ path!)) as {
        registerWarDateTimePickerTimePanel(): void;
      };
      plugin.registerWarDateTimePickerTimePanel();
      await customElements.whenDefined('war-date-time-picker');
      const value = kind === 'time' ? '03:00' : '2024-03-15T03:00';
      document.body.innerHTML = `<war-date-time-picker mode="${kind}" display="inline" hour-cycle="h23"
        time-view="clock" clock-inner-ring minute-step="5" time-zone="UTC" iso-format="local" ${kind === 'time' ? 'value-type="plain-time"' : ''}
        default-value="${value}" label="Time"></war-date-time-picker>`;
    },
    [PLUGIN, mode],
  );
  await expect(page.locator('.dial')).toBeVisible();
}

const value = (page: Page) =>
  page.evaluate(() =>
    String(
      (document.querySelector('war-date-time-picker') as unknown as { getValue(): unknown }).getValue(),
    ),
  );

/** The middle of a mark, on screen. */
async function spot(page: Page, mark: number) {
  await page.locator('.dial').scrollIntoViewIfNeeded();
  const box = (await page.locator(`.mark[data-value="${mark}"] circle.hit`).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

for (const mode of ['time', 'datetime'] as const) {
  test(`${mode}: a tap picks the hour, moves to the minutes and picks them`, async ({ page }) => {
    await mount(page, mode);
    const hour = await spot(page, 15);
    await page.mouse.click(hour.x, hour.y);
    await expect(page.locator('[part="dial-proxy"]')).toHaveAttribute('aria-label', 'Minutes');
    const minute = await spot(page, 25);
    await page.mouse.click(minute.x, minute.y);
    expect(await value(page)).toContain('15:25');
  });

  test(`${mode}: dragging moves the hand and commits where it is released`, async ({ page }) => {
    await mount(page, mode);
    const from = await spot(page, 3);
    const to = await spot(page, 8);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await expect(page.locator('[part="clock-hour"]')).toHaveText(/08/);
    await page.mouse.up();
    expect(await value(page)).toContain('08:00');
  });
}

test('the dial keeps its keyboard control: focus, name and arrows', async ({ page }) => {
  await mount(page, 'time');
  const dial = page.getByRole('spinbutton', { name: 'Hours' });
  await dial.focus();
  await expect(dial).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(dial).toHaveAttribute('aria-valuenow', '4');
  expect(await value(page)).toContain('04:00');
});
