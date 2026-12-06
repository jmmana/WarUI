import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('the four thin adapters show identical state, patch minimally and pass the conformance suite', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F27/');
  const parity = page.getByText(/^All adapters show identical state: /);
  await expect(parity).toHaveText('All adapters show identical state: yes.', {
    timeout: 30_000,
  });

  await page
    .getByRole('combobox', { name: 'Sort', exact: true })
    .selectOption('age:desc');
  await expect(
    page.getByRole('status', { name: 'Adapter status' }),
  ).toContainText('Shared options applied to every adapter.');
  await expect(parity).toHaveText('All adapters show identical state: yes.');
  const webComponent = page.getByRole('tabpanel', { name: 'Web Component' });
  await expect(webComponent).toContainText('rows r4 r2 r3 r5 r1');
  await expect(webComponent).toContainText('Last patch: sort.');
  await expect(
    webComponent.getByRole('columnheader', { name: 'Age' }),
  ).toHaveAttribute('aria-sort', 'descending');

  const tabs = page.getByRole('tablist', { name: 'Live adapter' });
  await tabs.getByRole('tab', { name: 'React' }).click();
  const react = page.getByRole('tabpanel', { name: 'React' });
  await expect(react).toBeVisible();
  await expect(react).toContainText('rows r4 r2 r3 r5 r1');

  await page
    .getByRole('combobox', { name: 'Page size', exact: true })
    .selectOption('2');
  await expect(react).toContainText('rows r4 r2;');
  await expect(react).toContainText('Last patch: pageSize.');
  await expect(parity).toHaveText('All adapters show identical state: yes.');

  // Clicking a header sorts by it; with the header focused, ArrowDown moves to the first row and Space selects it.
  await react.getByRole('columnheader', { name: 'Name' }).click();
  await expect(react).toContainText('rows r1 r5;');
  // The styled grid redraws its header on a sort: put the keyboard back on it.
  await react.getByRole('columnheader', { name: 'Name' }).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await expect(react).toContainText('selected r1');

  await tabs.getByRole('tab', { name: 'React' }).press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Vue' })).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Vue' })).toContainText(
    'Last patch: pageSize.',
  );

  await page.getByRole('button', { name: 'Run conformance scenario' }).click();
  await expect(
    page.getByRole('status', { name: 'Adapter status' }),
  ).toContainText('Conformance: 4 of 4 adapters pass.', { timeout: 60_000 });
  await expect(
    page.getByRole('list', { name: 'Conformance results' }),
  ).toContainText('Angular: pass (8/8)');

  // Firefox on Linux crashes in the axe scan (#1829); Chromium and WebKit still run it.
  if (browserName === 'firefox') return;
  expect(
    (
      await new AxeBuilder({ page }).setLegacyMode().analyze()
    ).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});
