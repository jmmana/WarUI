import { expect, test, type Page } from '@playwright/test';

async function add(page: Page, markup: string) {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async (html) => {
    await customElements.whenDefined('war-tooltip');
    document.body.innerHTML = html;
    const tip = document.querySelector('war-tooltip');
    await (tip as HTMLElement & { updateComplete: Promise<boolean> })
      .updateComplete;
  }, markup);
}

test('delegated table tips follow keyboard focus and survive recycled rows', async ({
  page,
}) => {
  await add(
    page,
    '<div id="table"><button data-tooltip="Row 1">First</button><button data-tooltip="Row 2">Second</button></div><war-tooltip pattern="table" delegate="#table"></war-tooltip>',
  );
  const first = page.getByRole('button', { name: 'First' });
  const second = page.getByRole('button', { name: 'Second' });
  const tip = page.getByRole('tooltip');
  await first.focus();
  await expect(tip).toHaveText('Row 1');
  await expect(first).toHaveAccessibleDescription('Row 1');
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  await expect(tip).toHaveText('Row 2');
  await expect(second).toHaveAccessibleDescription('Row 2');
  await second.evaluate((element) =>
    element.setAttribute('data-tooltip', 'Row 200'),
  );
  await expect(tip).toHaveText('Row 200');
  await second.evaluate((element) => element.remove());
  await expect(tip).toBeHidden();
});

test('first Escape closes a tooltip inside a native modal and second Escape closes the modal', async ({
  page,
}) => {
  await add(
    page,
    '<dialog aria-label="Settings"><war-tooltip container="local" content="Choose the export format"><button>Export settings</button></war-tooltip></dialog>',
  );
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await page
    .locator('dialog')
    .evaluate((node) => (node as HTMLDialogElement).showModal());
  const action = page.getByRole('button', { name: 'Export settings' });
  await expect(action).toBeFocused();
  await expect(page.getByRole('tooltip')).toHaveText(
    'Choose the export format',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(action).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('progressive tooltip uses the authored title until scripts enhance it', async ({
  browser,
  page,
}) => {
  const fallback =
    '<war-tooltip progressive><button id="native" title="The original title">Report</button></war-tooltip>';
  const withoutScripts = await browser.newContext({ javaScriptEnabled: false });
  try {
    const fallbackPage = await withoutScripts.newPage();
    await fallbackPage.goto('data:text/html,' + encodeURIComponent(fallback));
    await expect(
      fallbackPage.getByRole('button', { name: 'Report' }),
    ).toHaveAttribute('title', 'The original title');
  } finally {
    await withoutScripts.close();
  }
  await add(page, fallback);
  const button = page.getByRole('button', { name: 'Report' });
  await expect(button).not.toHaveAttribute('title', 'The original title');
  await button.focus();
  await expect(page.getByRole('tooltip')).toHaveText('The original title');
});
