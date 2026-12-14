import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const url = (id: string) =>
  `http://127.0.0.1:4321/components/speed-dial/${id}/`;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test('SPEE-A09-F07 has no axe violations closed, open, disabled, light and dark', async ({
  page,
}) => {
  await page.goto(url('SPEE-A09-F07'));
  await expect(page.locator('war-speed-dial')).toHaveCount(3);
  await expect(
    page.locator('war-speed-dial[data-audit="open-dark"]'),
  ).toHaveAttribute('data-war-open', 'true');
  const results = await new AxeBuilder({ page })
    .include('war-speed-dial')
    .withTags(TAGS)
    .analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole('button', { name: 'Run Accessibility Audit' }).click();
  await expect(page.getByText('closed-light: 0 violations')).toBeVisible();
  await expect(page.getByText('open-dark: 0 violations')).toBeVisible();
});

test('SPEE-A09-F10 open, select and Escape agree in every engine', async ({
  page,
}) => {
  await page.goto(url('SPEE-A09-F10'));
  await page.getByRole('button', { name: 'Run compatibility checks' }).click();
  const log = page.locator('output[data-log]');
  await expect(log).toContainText('open: pass');
  await expect(log).toContainText('Escape dismisses: pass');
  await expect(log).not.toContainText('FAIL');
});

test('SPEE-A09-F12 recipe journey works against the live dial', async ({
  page,
}) => {
  await page.goto(url('SPEE-A09-F12'));
  await page.getByRole('button', { name: 'Run E2E recipe demo' }).click();
  const log = page.locator('output[data-log]');
  await expect(log).toContainText('Escape closes');
  await expect(log).not.toContainText('FAIL');
  const dial = page.locator('war-speed-dial');
  await dial.getByRole('button', { name: 'Create' }).click();
  await expect(dial).toHaveAttribute('data-war-open', 'true');
  await expect(dial.getByRole('button', { name: 'Create' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  // WebKit does not focus a clicked button, so press the key on it.
  await dial.getByRole('button', { name: 'Create' }).press('Escape');
  await expect(dial).toHaveAttribute('data-war-open', 'false');
});

test('SPEE-A09-F09 playground writes the snippet for the chosen props', async ({
  page,
}) => {
  await page.goto(url('SPEE-A09-F09'));
  await page.getByLabel('dialDirection').selectOption('left');
  await expect(page.getByRole('tabpanel', { name: 'HTML' })).toContainText(
    'dial-direction="left"',
  );
  await page.getByRole('tab', { name: 'React' }).click();
  await expect(page.getByRole('tabpanel', { name: 'React' })).toContainText(
    'dialDirection="left"',
  );
});
