import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('lists sheets, reads typed cells under a title block and switches formula mode', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F21/');
  const sheet = page.getByRole('combobox', { name: 'Sheet', exact: true });
  await expect(sheet.locator('option')).toHaveText([
    'Cover',
    'Q1',
    'Q2',
    'Lookup (hidden)',
  ]);
  await expect(sheet).toHaveValue('Q2');
  const status = page.getByRole('status', { name: 'Workbook status' });
  await expect(status).toContainText(
    '4 rows from Q2, rows 4 to 7, 1900 date system',
  );
  const preview = page.getByRole('grid', { name: 'Workbook preview' });
  await expect(preview.getByRole('columnheader')).toHaveText([
    'Region',
    'Customer',
    'Order date',
    'Amount',
    'With tax',
  ]);
  await expect(preview).toContainText('2024-04-02 (Date)');
  await expect(preview).toContainText('2024-05-17 09:15 (Date)');
  await expect(preview).toContainText('101.79 (number)');
  await expect(preview).toContainText('李 小龍');

  await sheet.selectOption('Q1');
  await expect(status).toContainText('3 rows from Q1');
  await page.getByLabel('Formula read mode').selectOption('formulaText');
  await expect(preview).toContainText('=D4*1.16');
});

test('announces a clear error for a file that is not a workbook', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F21/');
  await expect(
    page.getByRole('status', { name: 'Workbook status' }),
  ).toContainText('rows from Q2');
  await page.getByLabel('Workbook file (.xlsx)').setInputFiles({
    name: 'broken.xlsx',
    mimeType:
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from('id,name\n1,Ada\n'),
  });
  await expect(page.getByRole('alert')).toContainText(
    'corrupt or not an XLSX workbook',
  );
  await page.getByRole('button', { name: 'Use the sample workbook' }).click();
  await expect(
    page.getByRole('status', { name: 'Workbook status' }),
  ).toContainText('rows from');
});
