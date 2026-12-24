import { expect, test, type Locator, type Page } from '@playwright/test';

/** Width and centre of the button, what is visible inside it and whether the label is cut. */
const measure = (host: Locator) =>
  host.evaluate((element) => {
    const button = element.shadowRoot!.querySelector('button')!;
    const spinner = button.querySelector('[part=spinner]')?.getBoundingClientRect();
    const label = button.querySelector<HTMLElement>('[part=label]')!;
    const range = document.createRange();
    range.selectNodeContents(element);
    const text = range.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    const shown = getComputedStyle(label.closest('[part=text]')!).opacity !== '0';
    return {
      width: box.width,
      top: box.top,
      spinnerOffCentre: spinner ? Math.abs(spinner.left + spinner.width / 2 - (box.left + box.width / 2)) : null,
      labelShown: shown,
      cut: shown && (text.left < box.left - 0.5 || text.right > box.right + 0.5),
    };
  });

async function load(page: Page, id: string) {
  const host = page.locator(`#${id}`);
  await expect(host.locator('button')).toBeVisible();
  const before = await measure(host);
  await host.evaluate((element) => ((element as unknown as { loading: boolean }).loading = true));
  await expect(host.locator('[part=spinner]')).toBeVisible();
  await page.waitForTimeout(300);
  return { host, before, after: await measure(host) };
}

for (const direction of ['ltr', 'rtl']) {
  test(`${direction}: a loading button keeps its width and never cuts its label`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/e2e/fixtures/war-button-loading.html');
    await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
    for (const id of ['short', 'long', 'small', 'large', 'icon', 'with-icon', 'wide']) {
      const { host, before, after } = await load(page, id);
      expect(Math.abs(after.width - before.width), id).toBeLessThan(1);
      expect(Math.abs(after.top - before.top), `${id} moved`).toBeLessThan(1);
      expect(after.cut, `${id} cut`).toBe(false);
      if (!after.labelShown) expect(after.spinnerOffCentre!, `${id} centre`).toBeLessThan(2);
      // The accessible name stays, whatever is shown.
      if (id === 'short') await expect(host.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-busy', 'true');
      if (id === 'wide') expect(after.labelShown).toBe(true);
    }
    const free = await load(page, 'free');
    expect(free.after.width).toBeGreaterThan(free.before.width);
    expect(free.after.labelShown).toBe(true);
  });
}
