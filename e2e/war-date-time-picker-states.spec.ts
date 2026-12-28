import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';
const THEMES = ['light', 'dark', 'high-contrast'] as const;

/** Puts a picker on the page, inside a form, in one of the themes. */
async function mount(
  page: Page,
  props: Record<string, unknown>,
  theme: (typeof THEMES)[number] = 'light',
) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options, name]) => {
      await import(/* @vite-ignore */ path as string);
      const source = '/packages/themes/src/index.ts';
      const { themes } = await import(/* @vite-ignore */ source);
      for (const [token, value] of Object.entries(
        themes[name as string] as object,
      ))
        document.documentElement.style.setProperty(
          `--war-color-${token}`,
          value as string,
        );
      document.body.style.background = 'var(--war-color-surface)';
      document.body.style.color = 'var(--war-color-on-surface)';
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      Object.assign(el, {
        mode: 'date',
        lang: 'en-US',
        label: 'Departure',
        name: 'departure',
        viewDate: Date.UTC(2024, 4, 15, 12),
        today: Date.UTC(2024, 4, 21, 12),
        ...(options as object),
      });
      const form = document.createElement('form');
      const submit = document.createElement('button');
      submit.textContent = 'Submit';
      form.addEventListener('submit', (event) => event.preventDefault());
      form.append(el, submit);
      document.body.replaceChildren(form);
      await el.updateComplete;
    },
    [PICKER, props, theme] as const,
  );
  await page.waitForLoadState('networkidle');
}

const picker = (page: Page) => page.locator('war-date-time-picker');
const day = (page: Page, iso: string) =>
  picker(page).locator(`[data-day="${iso}"]`);
const states = {
  display: 'inline',
  selection: 'range',
  defaultRangeValue: { start: '2024-05-06', end: '2024-05-09' },
  disabledDates: ['2024-05-14'],
};

/**
 * Contrast of a day's text, or of its focus ring, against what is behind it.
 * The colours are painted on a canvas, so every CSS notation can be read.
 */
async function contrast(page: Page, iso: string, what: 'text' | 'ring') {
  return day(page, iso).evaluate((cell, kind) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const paint = canvas.getContext('2d', { willReadFrequently: true })!;
    const fill = (color: string) => {
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
    };
    const read = () => {
      const [r, g, b] = [...paint.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    fill(getComputedStyle(document.body).backgroundColor);
    if (kind === 'text') fill(getComputedStyle(cell).backgroundColor);
    const behind = read();
    const style = getComputedStyle(cell);
    fill(kind === 'text' ? style.color : style.outlineColor);
    const front = read();
    return (Math.max(front, behind) + 0.05) / (Math.min(front, behind) + 0.05);
  }, what);
}

for (const theme of THEMES) {
  test(`DATE-A16-F16 day text keeps its contrast in the ${theme} theme`, async ({
    page,
  }) => {
    await mount(page, states, theme);
    await page.mouse.move(0, 0);
    const least = theme === 'high-contrast' ? 7 : 4.5;
    // Plain, range start, range middle, range end and today.
    for (const date of [16, 6, 7, 9, 21]) {
      const iso = `2024-05-${String(date).padStart(2, '0')}`;
      expect(await contrast(page, iso, 'text'), iso).toBeGreaterThanOrEqual(
        least,
      );
    }
  });

  test(`DATE-A16-F15 the focus ring keeps 3:1 in the ${theme} theme`, async ({
    page,
  }) => {
    await mount(page, states, theme);
    await day(page, '2024-05-15').focus();
    await page.keyboard.press('ArrowRight');
    const focused = day(page, '2024-05-16');
    await expect(focused).toBeFocused();
    await expect(focused).toHaveCSS('outline-style', 'solid');
    await expect(focused).toHaveCSS('outline-width', '2px');
    expect(await contrast(page, '2024-05-16', 'ring')).toBeGreaterThanOrEqual(
      3,
    );
  });
}

test('DATE-A16-F15 a focused day is not covered, at the edges either', async ({
  page,
}) => {
  await mount(page, { display: 'popup' });
  await picker(page).locator('[part=trigger]').click();
  for (const iso of ['2024-05-01', '2024-05-31']) {
    await day(page, iso).focus();
    const onTop = await day(page, iso).evaluate((cell) => {
      const box = cell.getBoundingClientRect();
      const root = cell.getRootNode() as ShadowRoot;
      const hit = root.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      return cell === hit || cell.contains(hit);
    });
    expect(onTop, iso).toBe(true);
  }
});

test('DATE-A16-F17 forced colors keep selected, disabled, range and focus', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'WebKit does not emulate forced colors');
  await page.emulateMedia({ forcedColors: 'active' });
  await mount(page, states);
  const system = await page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.cssText =
      'forced-color-adjust:none;background:Highlight;color:GrayText';
    document.body.append(probe);
    const { backgroundColor, color } = getComputedStyle(probe);
    probe.remove();
    return { highlight: backgroundColor, gray: color };
  });
  await expect(day(page, '2024-05-06')).toHaveCSS(
    'background-color',
    system.highlight,
  );
  await expect(day(page, '2024-05-14')).toHaveCSS('color', system.gray);
  await expect(day(page, '2024-05-07')).toHaveCSS('outline-style', 'solid');
  await day(page, '2024-05-15').focus();
  await page.keyboard.press('ArrowRight');
  await expect(day(page, '2024-05-16')).toHaveCSS('outline-style', 'solid');
});

test('DATE-A16-F21 Escape or a release outside cancels a drag', async ({
  page,
}) => {
  await mount(page, {
    display: 'inline',
    selection: 'range',
    dragSelect: true,
  });
  const value = () =>
    picker(page).evaluate((el) =>
      JSON.stringify((el as unknown as { rangeValue?: unknown }).rangeValue),
    );
  const centre = async (iso: string) => {
    const box = (await day(page, iso).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  const before = await value();
  const from = await centre('2024-05-06');
  const to = await centre('2024-05-09');

  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(...to, { steps: 4 });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect(await value()).toBe(before);

  await page.mouse.move(...from);
  await page.mouse.down();
  await page.mouse.move(2, 600, { steps: 4 });
  await page.mouse.up();
  expect(await value()).toBe(before);
});

test('DATE-A16-F26 the full screen sheet stays a dialog that traps and returns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await mount(page, {
    display: 'popup',
    mobileBreakpoint: 99999,
    mobilePresentation: 'fullscreen',
  });
  const trigger = picker(page).locator('[part=trigger]');
  await trigger.click();
  await expect(picker(page).getByRole('dialog')).toHaveCount(1);
  await expect(picker(page).locator('[data-cell]:focus')).toHaveCount(1);
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    expect(
      await picker(page).evaluate(
        (el) =>
          !!el.shadowRoot!.activeElement?.closest('dialog, [role=dialog]'),
      ),
      `Tab ${i + 1}`,
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('DATE-A16-F13 submitting a required empty picker focuses it', async ({
  page,
}) => {
  await mount(page, { display: 'popup', required: true });
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(picker(page).locator('[aria-invalid=true]')).toBeFocused();
});

test('DATE-A16-F28 axe finds nothing in the date configurations', async ({
  page,
}) => {
  const configurations: Record<string, Record<string, unknown>> = {
    inline: { display: 'inline' },
    range: states,
    months: { display: 'inline', startView: 'month' },
    years: { display: 'inline', startView: 'year' },
    invalid: { display: 'inline', invalid: true, errorMessage: 'Pick again.' },
    popup: { display: 'popup' },
  };
  for (const [name, props] of Object.entries(configurations)) {
    await mount(page, props);
    if (name === 'popup') await picker(page).locator('[part=trigger]').click();
    await page.mouse.move(0, 0);
    const { violations } = await new AxeBuilder({ page })
      .include('war-date-time-picker')
      .analyze();
    expect(
      violations.map((v) => v.id),
      name,
    ).toEqual([]);
  }
});
