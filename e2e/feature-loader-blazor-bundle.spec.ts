import { expect, test } from '@playwright/test';

/**
 * The bundle the Blazor package serves as static web assets (and any CDN copy
 * of it): one feature of text-box must load from the chunk next to the entry,
 * and the Spanish texts must be registered.
 */
const BASE = '/dotnet/src/WarUI.Blazor/wwwroot/';

test('a text-box feature loads from a relative chunk of the bundle', async ({
  page,
}) => {
  const chunks: string[] = [];
  page.on('request', (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith(BASE) && /warui-.+\.mjs$/.test(pathname))
      chunks.push(pathname);
  });
  await page.goto('/e2e/fixtures/feature-loader.html');
  await page.evaluate(async (base) => {
    await import(`${base}warui-interop.js`);
    await customElements.whenDefined('war-text-box');
  }, BASE);
  expect(chunks.some((name) => name.includes('warui-locale-es'))).toBe(false);
  const before = chunks.length;
  await page.evaluate(async () => {
    const el = document.createElement('war-text-box');
    el.id = 'copy';
    el.setAttribute('label', 'Copy');
    document.body.append(el);
    await (el as unknown as { updateComplete: Promise<boolean> })
      .updateComplete;
    (el as unknown as { copyable: boolean }).copyable = true;
    await (el as unknown as { updateComplete: Promise<boolean> })
      .updateComplete;
  });
  await expect(page.locator('#copy [part~="action-copy"]')).toBeVisible();
  expect(chunks.length).toBeGreaterThan(before);
});

for (const [lang, requested] of [
  ['es-MX', true],
  ['en', false],
] as const) {
  test(`a ${lang} page ${requested ? 'requests' : 'does not request'} the Spanish texts`, async ({
    page,
  }) => {
    const files: string[] = [];
    page.on('request', (request) => {
      files.push(new URL(request.url()).pathname);
    });
    await page.goto('/e2e/fixtures/feature-loader.html');
    await page.evaluate(async ([base, language]) => {
      document.documentElement.lang = language ?? 'en';
      await import(`${base}warui-interop.js`);
      await customElements.whenDefined('war-text-box');
    }, [BASE, lang]);
    await page.waitForTimeout(500);
    expect(files.some((name) => name.endsWith('warui-locale-es.mjs'))).toBe(
      requested,
    );
  });
}
