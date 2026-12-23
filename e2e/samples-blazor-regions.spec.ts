import { expect, test } from '@playwright/test';

const hosts = {
  'Blazor Server': 'http://127.0.0.1:5181/regions',
  'Blazor WebAssembly': 'http://127.0.0.1:5182/regions',
};

for (const [host, route] of Object.entries(hosts)) {
  test(`${host}: a typed list is validated by the EditForm`, async ({ page, browserName }) => {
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
    // Set by element reference (the message is outside the shadow tree), which
    // Playwright's own accessibility helpers do not read.
    await expect
      .poll(() =>
        input.evaluate((node) => {
          const linked = (node as { ariaDescribedByElements?: Element[] | null }).ariaDescribedByElements;
          return linked?.map((item) => item.textContent?.trim()).join() ?? node.getAttribute('aria-description');
        }),
      )
      .toBe('Choose your regions.');
    if (browserName === 'chromium') {
      // What the browser really hands to a screen reader.
      const session = await page.context().newCDPSession(page);
      const tree = await session.send('Accessibility.getFullAXTree');
      const combobox = tree.nodes.find((node) => node.role?.value === 'combobox');
      expect(combobox?.description?.value).toBe('Choose your regions.');
    }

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

test('Blazor static rendering posts the typed list by name', async ({ page }) => {
  await page.goto('http://127.0.0.1:5181/regions-post');
  const inputs = page.locator('input[type=hidden][name="Model.Items"]');
  await expect(inputs).toHaveCount(2);
  await inputs.first().evaluate((node) => ((node as HTMLInputElement).value = 'Africa'));
  await page.getByRole('button', { name: 'Post' }).click();
  await expect(page.getByRole('status', { name: 'Posted' })).toHaveText('Africa, Asia');
});
