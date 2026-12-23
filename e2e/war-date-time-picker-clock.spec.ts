import { expect, test, type Page } from '@playwright/test';

const PLUGIN =
  '/packages/components/src/components/date-time-picker/time-panel-plugin.ts';

/** A picker showing the 24-hour clock dial, after a button to tab from. */
async function mount(
  page: Page,
  mode: 'time' | 'datetime',
  commit = 'pointerup',
) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, kind, on]) => {
      const plugin = (await import(/* @vite-ignore */ path!)) as {
        registerWarDateTimePickerTimePanel(): void;
      };
      plugin.registerWarDateTimePickerTimePanel();
      await customElements.whenDefined('war-date-time-picker');
      const value = kind === 'time' ? '03:00' : '2024-03-15T03:00';
      document.body.innerHTML = `<war-date-time-picker mode="${kind}" display="inline" hour-cycle="h23"
        time-view="clock" pointer-commit="${on}" clock-inner-ring minute-step="5" time-zone="UTC" iso-format="local" ${kind === 'time' ? 'value-type="plain-time"' : ''}
        default-value="${value}" label="Time"></war-date-time-picker>`;
    },
    [PLUGIN, mode, commit],
  );
  await expect(page.locator('.dial')).toBeVisible();
}

const value = (page: Page) =>
  page.evaluate(() =>
    String(
      (
        document.querySelector('war-date-time-picker') as unknown as {
          getValue(): unknown;
        }
      ).getValue(),
    ),
  );

/** The middle of a mark, on screen. */
async function spot(page: Page, mark: number) {
  await page.locator('.dial').scrollIntoViewIfNeeded();
  const box = (await page
    .locator(`.mark[data-value="${mark}"] circle.hit`)
    .boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

for (const mode of ['time', 'datetime'] as const) {
  test(`${mode}: a tap picks the hour, moves to the minutes and picks them`, async ({
    page,
  }) => {
    await mount(page, mode);
    const hour = await spot(page, 15);
    await page.mouse.click(hour.x, hour.y);
    await expect(page.locator('[part="dial-proxy"]')).toHaveAttribute(
      'aria-label',
      'Minutes',
    );
    const minute = await spot(page, 25);
    await page.mouse.click(minute.x, minute.y);
    expect(await value(page)).toContain('15:25');
  });

  test(`${mode}: dragging moves the hand and commits where it is released`, async ({
    page,
  }) => {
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

test('pointer-commit="click": a drag commits with the click, a tap still works', async ({
  page,
}) => {
  await mount(page, 'time', 'click');
  await page.evaluate(() => {
    const picker = document.querySelector('war-date-time-picker')!;
    const seen: string[] = [];
    (window as unknown as { seen: string[] }).seen = seen;
    for (const type of ['pointerup', 'click', 'war-value-change'])
      picker
        .shadowRoot!.querySelector('.dial')!
        .addEventListener(type, () => seen.push(type));
    picker.addEventListener('war-value-change', () => seen.push('change'));
  });
  const from = await spot(page, 3);
  const to = await spot(page, 8);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  expect(await value(page)).toContain('08:00');
  const seen = await page.evaluate(
    () => (window as unknown as { seen: string[] }).seen,
  );
  expect(seen).toEqual(['pointerup', 'click', 'change']);
  const minute = await spot(page, 25);
  await page.mouse.click(minute.x, minute.y);
  expect(await value(page)).toContain('08:25');
});

test('the dial keeps its keyboard control: focus, name and arrows', async ({
  page,
}) => {
  await mount(page, 'time');
  const dial = page.getByRole('spinbutton', { name: 'Hours' });
  await dial.focus();
  await expect(dial).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(dial).toHaveAttribute('aria-valuenow', '4');
  expect(await value(page)).toContain('04:00');
});

/** Sets properties of the mounted picker. */
const set = (page: Page, props: Record<string, unknown>) =>
  page.evaluate(async (next) => {
    const picker = document.querySelector('war-date-time-picker')!;
    Object.assign(picker, next);
    await (picker as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  }, props);

test('releasing outside the dial cancels, also after one jump out of it', async ({ page }) => {
  await mount(page, 'time');
  const from = await spot(page, 3);
  const to = await spot(page, 8);
  const box = (await page.locator('.dial').boundingBox())!;
  for (const way of [[to, { x: box.x + box.width + 60, y: from.y }], [{ x: box.x + box.width + 60, y: from.y }]]) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (const point of way) await page.mouse.move(point.x, point.y);
    await page.mouse.up();
    expect(await value(page)).toContain('03:00');
    // Nothing is left dragging: moving over the dial changes nothing.
    await page.mouse.move(to.x, to.y, { steps: 4 });
    await expect(page.locator('[part="clock-hour"]')).toHaveText(/03/);
  }
});

test('with clockDrag off a drag does nothing and a tap still picks', async ({ page }) => {
  await mount(page, 'time');
  await set(page, { clockDrag: false, clockAutoAdvance: false });
  const from = await spot(page, 3);
  const to = await spot(page, 8);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 6 });
  await page.mouse.up();
  expect(await value(page)).toContain('03:00');
  await page.mouse.click(to.x, to.y);
  expect(await value(page)).toContain('08:00');
});

test('dragSnap label moves the minutes in fives, step follows the minute step', async ({ page }) => {
  await mount(page, 'time');
  await set(page, { minuteStep: 1, dragSnap: 'label' });
  await page.locator('[part="clock-minute"]').click();
  const from = await spot(page, 0);
  const to = await spot(page, 15);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y + 6, { steps: 6 });
  await page.mouse.up();
  expect(await value(page)).toMatch(/03:(15|20)/);
});

test('a wider hit radius takes a tap beside the number', async ({ page }) => {
  await mount(page, 'time');
  await set(page, { dialHitRadius: 9, clockAutoAdvance: false });
  const hit = (await page.locator('.mark[data-value="3"] circle.hit').boundingBox())!;
  await page.mouse.click(hit.x + hit.width / 2, hit.y + hit.height - 2);
  expect(await value(page)).toContain('03:00');
  const six = (await page.locator('.mark[data-value="6"] circle.hit').boundingBox())!;
  await page.mouse.click(six.x + 2, six.y + six.height / 2);
  expect(await value(page)).toContain('06:00');
});

test('the split dial takes 12 to 23 from its inner ring', async ({ page }) => {
  await mount(page, 'time');
  await set(page, { clockInnerHours: '12-23' });
  const hour = await spot(page, 12);
  await page.mouse.click(hour.x, hour.y);
  expect(await value(page)).toContain('12:00');
});
