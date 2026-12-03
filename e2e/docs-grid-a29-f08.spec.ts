import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows the parsed host and confirms external modifier-clicks without leaking opener access', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F08/');
  const link = page.getByRole('link', {
    name: 'Partner portal (xn--bcher-kva.example)',
  });
  await expect(link).toHaveAttribute('rel', /noopener/u);
  await expect(link).toHaveAttribute('rel', /noreferrer/u);
  await page.getByLabel('Link target').selectOption('_self');
  await link.click({ modifiers: ['Control'] });
  const dialog = page.getByRole('dialog', {
    name: 'Confirm external navigation',
  });
  await expect(dialog).toContainText('xn--bcher-kva.example');
  await expect(dialog.getByRole('link', { name: 'Continue' })).toHaveAttribute(
    'target',
    '_blank',
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(link).toBeFocused();
});
