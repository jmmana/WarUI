import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('local grid operations and export make no network requests while offline', async ({
  page,
  context,
}) => {
  await page.goto('/components/grid/GRID-A29-F20/');
  await expect(
    page.getByRole('button', { name: 'Run network audit' }),
  ).toBeVisible();
  await page.getByLabel('Block network APIs during audit').check();
  const requests: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('blob:')) requests.push(request.url());
  });
  page.on('websocket', (socket) => requests.push(socket.url()));
  await context.setOffline(true);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Run network audit' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('offline.csv');
  await expect(page.getByText('0 grid requests')).toBeVisible();
  expect(requests).toEqual([]);
});
