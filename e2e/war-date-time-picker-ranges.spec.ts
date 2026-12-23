import { expect, test, type Page } from '@playwright/test';

/** An inline time range, or a date-time range with endpoint tabs. */
async function mount(page: Page, attributes: string) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(async (extra) => {
    await customElements.whenDefined('war-date-time-picker');
    document.body.innerHTML = `<war-date-time-picker selection="range" show-range-time
      range-time-layout="columns" time-zone="UTC" hour-cycle="h23" minute-step="30"
      label="Hours" ${extra}></war-date-time-picker>`;
  }, attributes);
}

test('the end follows a start moved past it, and ends too early cannot be chosen', async ({ page }) => {
  await mount(
    page,
    'mode="time" range-start-policy="shift" min-duration="30" default-start-time="09:00" default-end-time="17:30"',
  );
  const field = page.locator('[part="input"]');
  await expect(field).toHaveValue('09:00 – 17:30');
  await page.locator('[part="trigger"]').click();
  await expect(page.locator('select[data-time="end"][data-unit="hour"] option[value="08"]')).toBeDisabled();
  await page.locator('select[data-time="start"][data-unit="hour"]').selectOption('18');
  await expect(field).toHaveValue('18:00 – 18:30');
});

test('the Start and End tabs edit one end at a time, by pointer and arrows', async ({ page }) => {
  await mount(page, 'mode="datetime" display="inline" endpoint-tabs default-value="2024-03-18"');
  await page.locator('[data-day="2024-03-18"]').click();
  await page.locator('[data-day="2024-03-20"]').click();
  await page.locator('#range-tab-end').click();
  await expect(page.locator('#range-tab-end')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('select[data-unit="hour"]')).toHaveCount(1);
  await page.locator('#range-tab-end').press('ArrowLeft');
  await expect(page.locator('#range-tab-start')).toBeFocused();
  await expect(page.locator('select[data-time="start"][data-unit="hour"]')).toBeVisible();
});
