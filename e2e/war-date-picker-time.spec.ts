import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-picker/war-date-picker.ts';
const TIME_CODE = /date-picker\/features\/time\.ts/;

async function mount(page: Page, attributes: string) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, markup]) => {
      await import(/* @vite-ignore */ path!);
      await customElements.whenDefined('war-date-picker');
      document.body.innerHTML = `<war-date-picker label="When" ${markup}></war-date-picker>`;
    },
    [PICKER, attributes],
  );
}

const value = (page: Page) =>
  page.evaluate(
    () =>
      (
        document.querySelector('war-date-picker') as unknown as {
          value: string;
        }
      ).value,
  );
const toggle = (page: Page) => page.locator('war-date-picker [part=toggle]');
const option = (page: Page, column: string, text: string) =>
  page
    .locator(`war-date-picker [aria-label^="${column}"] [role=option]`, {
      hasText: text,
    })
    .first();

test('time mode picks with the pointer and the keyboard, with no calendar', async ({
  page,
}) => {
  await mount(page, 'mode="time" hour-cycle="h23" minute-step="5"');
  await toggle(page).click();
  await option(page, 'Hours', '10').click();
  await expect(page.locator('war-date-picker [part=grid]')).toHaveCount(0);
  await option(page, 'Hours', '10').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('4');
  await page.keyboard.press('5');
  expect(await value(page)).toBe('11:45');
});

test('time mode shows loading, never a calendar, then the failure and a retry', async ({
  page,
}) => {
  let release = () => undefined as void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(TIME_CODE, async (route) => {
    await held;
    await route.abort();
  });
  await mount(page, 'mode="time"');
  await toggle(page).click();
  const dialog = page.locator('war-date-picker dialog');
  await expect(dialog.getByRole('status').first()).toBeVisible();
  await expect(dialog.locator('[part=grid]')).toHaveCount(0);
  release();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(dialog.locator('[part=retry]')).toBeVisible();
  await expect(dialog.locator('[part=grid]')).toHaveCount(0);
});

test('date and time: the calendar opens first and the popup does not jump', async ({
  page,
}) => {
  let release = () => undefined as void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(TIME_CODE, async (route) => {
    await held;
    await route.continue();
  });
  await mount(
    page,
    'mode="datetime" hour-cycle="h23" value="2024-03-15T09:00"',
  );
  await toggle(page).click();
  const dialog = page.locator('war-date-picker dialog');
  await expect(dialog.locator('[part=grid]')).toBeVisible();
  // Until the positioning code arrives the dialog is clipped out, so not yet in its place.
  await expect(dialog).toHaveAttribute('data-placement', /./);
  const before = await dialog.boundingBox();
  release();
  await expect(dialog.locator('[part=time]')).toBeVisible();
  const after = await dialog.boundingBox();
  expect(Math.abs(after!.x - before!.x)).toBeLessThan(2);
  expect(Math.abs(after!.width - before!.width)).toBeLessThan(2);
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(2);
});

test('the time columns sit beside the calendar, below it on request and on a narrow screen', async ({
  page,
}) => {
  await mount(
    page,
    'mode="datetime" hour-cycle="h23" value="2024-03-15T09:00"',
  );
  await toggle(page).click();
  const grid = page.locator('war-date-picker [part=grid]').first();
  const time = page.locator('war-date-picker [part=time]');
  await expect(time).toBeVisible();
  const below = async () =>
    (await time.boundingBox())!.y >=
    (await grid.boundingBox())!.y + (await grid.boundingBox())!.height - 1;
  expect(await below()).toBe(false);
  await page.evaluate(() => {
    (
      document.querySelector('war-date-picker') as unknown as {
        timePanelPosition: string;
      }
    ).timePanelPosition = 'bottom';
  });
  await expect.poll(below).toBe(true);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.evaluate(() => {
    (
      document.querySelector('war-date-picker') as unknown as {
        timePanelPosition: string;
      }
    ).timePanelPosition = 'end';
  });
  await expect.poll(below).toBe(true);
});

test('right to left mirrors the arrows between the columns, and segments type', async ({
  page,
}) => {
  await mount(page, 'mode="time" hour-cycle="h23" value="10:30" dir="rtl"');
  await toggle(page).click();
  await option(page, 'Hours', '10').focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowDown');
  expect(await value(page)).toBe('10:31');
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    const picker = document.querySelector('war-date-picker') as unknown as {
      segmentEditing: boolean;
    };
    picker.segmentEditing = true;
  });
  const hours = page.locator('war-date-picker [data-kind=hour]');
  await hours.focus();
  await page.keyboard.type('0745');
  // The last part is committed on Enter or when the field is left.
  await page.keyboard.press('Enter');
  expect(await value(page)).toBe('07:45');
});

test('each list opens with the chosen entry at its top', async ({ page }) => {
  await mount(page, 'mode="time" hour-cycle="h23" value="08:40"');
  await toggle(page).click();
  const list = page.locator('war-date-picker [aria-label^="Minutes"]');
  await expect
    .poll(async () => {
      const top = (await list.boundingBox())!.y;
      const chosen = list.locator('[aria-selected="true"]');
      return Math.abs((await chosen.boundingBox())!.y - top);
    })
    .toBeLessThan(4);
});

test('a looping list goes round at both ends', async ({ page }) => {
  await mount(page, 'mode="time" hour-cycle="h23" value="00:00" wheel-loop');
  await toggle(page).click();
  const list = page.locator('war-date-picker [aria-label^="Hours"]');
  await expect(list.locator('[data-copy]')).toHaveCount(48);
  // One entry above the first real one is the last hour.
  await list.evaluate((el) => (el.scrollTop -= 30));
  const top = () =>
    list.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const root = el.getRootNode() as ShadowRoot;
      const at = root.elementFromPoint(box.x + box.width / 2, box.y + 5);
      return at?.textContent?.trim();
    });
  await expect.poll(top).toBe('23');
  await list.locator('[data-copy]', { hasText: '23' }).first().click();
  expect(await value(page)).toBe('23:00');
});

test('clock face: Tab reaches the milliseconds list and arrows move it', async ({
  page,
}) => {
  await mount(
    page,
    'mode="time" hour-cycle="h23" time-presentation="clock" show-milliseconds millisecond-step="50" value="03:00:00.250"',
  );
  await toggle(page).click();
  const dial = page.locator('war-date-picker [part=dial-proxy]');
  await dial.focus();
  const chosen = page.locator(
    'war-date-picker [aria-label="Milliseconds"] [aria-selected=true]',
  );
  // WebKit reaches buttons with Alt+Tab unless the system says otherwise.
  const webkit = test.info().project.name === 'webkit';
  await page.keyboard.press(webkit ? 'Alt+Tab' : 'Tab');
  await expect(chosen).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => value(page)).toBe('03:00:00.300');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect.poll(() => value(page)).toBe('03:00:00.300');
});
