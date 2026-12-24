import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-picker/war-date-picker.ts';

async function open(page: Page, attributes: string) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, markup]) => {
      await import(/* @vite-ignore */ path!);
      await customElements.whenDefined('war-date-picker');
      document.body.innerHTML = `<war-date-picker label="When" mode="time" hour-cycle="h23" time-presentation="wheel" ${markup}></war-date-picker>`;
      const el = document.querySelector('war-date-picker')!;
      (window as unknown as { seen: string[] }).seen = [];
      el.addEventListener('war-change', () =>
        (window as unknown as { seen: string[] }).seen.push(el.value),
      );
    },
    [PICKER, attributes],
  );
  await page.locator('war-date-picker [part=toggle]').click();
  await expect(hours(page)).toHaveAttribute('data-wheel', '');
}

const hours = (page: Page) => page.locator('war-date-picker .column').first();
const value = (page: Page) =>
  page.evaluate(() => document.querySelector('war-date-picker')!.value);
const changes = (page: Page) =>
  page.evaluate(() => (window as unknown as { seen: string[] }).seen);
/** How far the entry nearest the middle is from it, and its text. */
const centred = (page: Page) =>
  hours(page).evaluate((column) => {
    const box = column.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const all = [...column.querySelectorAll('button')].map((b) => {
      const r = b.getBoundingClientRect();
      return {
        off: Math.abs(r.top + r.height / 2 - middle),
        text: b.textContent!.trim(),
      };
    });
    return all.sort((a, b) => a.off - b.off)[0]!;
  });

test('the chosen hour rests in the middle, and opening commits nothing', async ({
  page,
}) => {
  await open(page, 'value="07:00"');
  await expect.poll(async () => (await centred(page)).text).toBe('07');
  expect((await centred(page)).off).toBeLessThan(2);
  await page.waitForTimeout(400);
  expect(await changes(page)).toEqual([]);
});

test('a drag with the mouse snaps and commits once', async ({ page }) => {
  await open(page, 'value="07:00"');
  await expect.poll(async () => (await centred(page)).text).toBe('07');
  const box = (await hours(page).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 90, { steps: 8 });
  expect(await changes(page)).toEqual([]);
  await page.mouse.up();
  await expect.poll(async () => (await changes(page)).length).toBe(1);
  await page.waitForTimeout(500);
  expect(await changes(page)).toHaveLength(1);
  const rest = await centred(page);
  expect(rest.off).toBeLessThan(2);
  expect(await value(page)).toBe(`${rest.text}:00`);
});

test('one notch of the mouse wheel is one entry, and disabled hours are never rested on', async ({
  page,
}) => {
  await open(page, 'value="07:00" max-time="09:00"');
  await hours(page).hover();
  await page.mouse.wheel(0, 100);
  await expect.poll(() => value(page)).toBe('08:00');
  for (let at = 0; at < 4; at++) await page.mouse.wheel(0, 100);
  await expect.poll(() => value(page)).toBe('09:00');
  await page.waitForTimeout(400);
  expect((await centred(page)).text).toBe('09');
});

test('a scroll that ends on a disabled hour goes back to an allowed one', async ({
  page,
}) => {
  await open(page, 'value="09:00" min-time="07:00"');
  await expect.poll(async () => (await centred(page)).text).toBe('09');
  const box = (await hours(page).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  // Downwards, so that the pointer stays inside the page.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 300, { steps: 6 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect.poll(() => value(page)).toBe('07:00');
  await expect.poll(async () => (await centred(page)).off).toBeLessThan(2);
});

test('arrow keys move one entry', async ({ page }) => {
  await open(page, 'value="07:00"');
  await hours(page).locator('[aria-selected=true]').focus();
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => value(page)).toBe('08:00');
  await expect.poll(async () => (await centred(page)).text).toBe('08');
});
