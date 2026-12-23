import { expect, test } from '@playwright/test';

const hosts = {
  'Blazor Server': 'http://127.0.0.1:5181/regions',
  'Blazor WebAssembly': 'http://127.0.0.1:5182/regions',
};

for (const [host, route] of Object.entries(hosts)) {
  test(`${host}: a typed list is validated by the EditForm`, async ({ page }) => {
    // Blazor WebAssembly downloads its runtime on a cold start.
    test.setTimeout(90_000);
    await page.goto(route);
    const element = page.locator('war-multi-select');
    const input = page.getByRole('combobox', { name: 'Regions' });
    const result = page.getByRole('status', { name: 'Result' });
    // The options arrive once the component is interactive.
    await expect
      .poll(() => element.evaluate((node) => (node as { options?: unknown[] }).options?.length), { timeout: 60_000 })
      .toBe(3);
    await element.evaluate((node) => node.classList.add('mine'));
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(result).toHaveText('invalid');
    await expect(element).toHaveClass(/\bmine\b.*\binvalid\b/);
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Choose your regions.');

    for (const name of ['Europe', 'Asia']) {
      await input.click();
      await page.getByRole('option', { name }).click();
      await page.keyboard.press('Escape');
    }
    await expect(element).toHaveClass(/\bmine\b.*\bmodified\b.*\bvalid\b/);
    await expect(input).not.toHaveAttribute('aria-invalid', 'true');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(result).toHaveText('Europe, Asia');

    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(() => element.evaluate((node) => (node as { value?: unknown[] }).value)).toEqual([]);
  });
}
