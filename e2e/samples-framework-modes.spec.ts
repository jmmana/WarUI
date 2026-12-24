import { expect, test, type Page } from '@playwright/test';

const NEXT = 'http://127.0.0.1:5183';

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

test('Next.js app router renders from a server component and hydrates', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const html = await (await request.get(`${NEXT}/app-router`)).text();
  expect(html).toMatch(/<war-button\b[^>]*>From the server<\/war-button>/);

  const errors = collectErrors(page);
  await page.goto(`${NEXT}/app-router`);
  await expect(async () => {
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByLabel('Count')).not.toHaveText('0', {
      timeout: 500,
    });
  }).toPass();
  expect(errors).toEqual([]);
});

test('Next.js streams the shell before the slow part', async () => {
  const response = await fetch(`${NEXT}/streaming`);
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  const chunks: { text: string; at: number }[] = [];
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push({ text: value, at: Date.now() });
  }
  const at = (part: string) =>
    chunks.find((chunk) => chunk.text.includes(part))!.at;
  expect(at('Loading report</war-button>')).toBeLessThan(
    at('Streamed report</war-button>') - 500,
  );
});
