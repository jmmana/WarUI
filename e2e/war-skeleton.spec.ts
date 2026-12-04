import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test('SKEL-A09-F07 has no axe violations while loading and after loading, in both themes', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-skeleton.html');
  const skeletons = page.locator('war-skeleton');
  await expect(skeletons.first()).toHaveAttribute('aria-busy', 'true');
  await expect(skeletons.first()).toHaveAttribute('data-war-loading', 'true');
  expect(
    (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations,
  ).toEqual([]);
  await skeletons.evaluateAll((all) =>
    all.forEach(
      (el) => ((el as HTMLElement & { loading: boolean }).loading = false),
    ),
  );
  await expect(skeletons.first()).toHaveAttribute('aria-busy', 'false');
  await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
  // Let the reveal fade finish: axe would read the half-transparent text mid-fade.
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll('war-skeleton')].every((el) =>
          [...(el.shadowRoot?.querySelectorAll('.content') ?? [])].every(
            (c) => getComputedStyle(c).opacity === '1',
          ),
        ),
      ),
    )
    .toBe(true);
  expect(
    (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations,
  ).toEqual([]);
});

test('SKEL-A09-F08 makes no outbound request besides the fixture assets', async ({
  page,
}) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto('/e2e/fixtures/war-skeleton.html');
  await page
    .locator('war-skeleton')
    .first()
    .evaluate((el) => {
      (el as HTMLElement & { loading: boolean }).loading = false;
    });
  const base = new URL(page.url()).hostname;
  expect(
    requested.filter(
      (url) => url.startsWith('http') && new URL(url).hostname !== base,
    ),
  ).toEqual([]);
});
