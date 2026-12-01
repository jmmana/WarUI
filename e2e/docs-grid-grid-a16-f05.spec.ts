import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('opens first-level groups by default and supports keyboard focus after toggles', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A16-F05/');
  const grid = page.getByRole('treegrid', {
    name: 'Projects by status and owner',
  });
  const active = grid.getByRole('button', { name: 'Collapse Active' });
  await expect(active).toBeVisible();
  const ari = grid.getByRole('button', { name: 'Expand Ari' });
  await expect(ari).toBeVisible();
  const project = grid.getByRole('gridcell', { name: 'Billing dashboard' });
  await expect(project).toHaveCount(0);
  await ari.press('ArrowRight');
  const openAri = grid.getByRole('button', { name: 'Collapse Ari' });
  await expect(project).toBeVisible();
  await openAri.press('ArrowRight');
  await expect(project).toBeFocused();
  await project.press('ArrowLeft');
  await expect(openAri).toBeFocused();
  await openAri.press('Space');
  await expect(project).toHaveCount(0);
  await expect(ari).toBeFocused();
  await page.getByLabel('Default expanded').selectOption('all');
  await expect(project).toBeVisible();
  await page.getByLabel('Default expanded').selectOption('none');
  await expect(ari).toHaveCount(0);
  await grid.getByRole('button', { name: 'Expand Active' }).click();
  await expect(ari).toBeVisible();
});
