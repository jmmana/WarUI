import { expect, test, type Page } from '@playwright/test';
import { watchPageErrors } from './fixtures/watch-page-errors.js';

const URL = '/e2e/fixtures/rich-text-editor-modal.html';

/** Opens the modal from its button and waits for the editor and its toolbar. */
async function openEditor(page: Page) {
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'Edit proposal' }).click();
  await expect(dialog).toBeVisible();
  // The editor is slotted: it is a child of `war-modal`, not of its shadow dialog.
  const modal = page.locator('war-modal');
  const surface = modal.getByRole('textbox', { name: 'Proposal text' });
  await expect(modal.getByRole('button', { name: 'Bold' })).toBeVisible();
  return { dialog, modal, surface };
}

const html = (page: Page) =>
  page.evaluate(() =>
    (document.querySelector('war-rich-text-editor') as HTMLElement & { toHTML(): string }).toHTML(),
  );

/** The name of the focused control, following shadow roots. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let node = document.activeElement;
    while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
    return node?.getAttribute('aria-label') || node?.textContent?.trim() || node?.tagName || '';
  });

test('the toolbar and Ctrl or Cmd shortcuts format text inside a modal', async ({ page }) => {
  const problems = watchPageErrors(page);
  await page.goto(URL);
  const { modal, surface } = await openEditor(page);
  await surface.click();
  await page.keyboard.press('ControlOrMeta+a');
  await modal.getByRole('button', { name: 'Bold' }).click();
  await expect.poll(() => html(page)).toContain('<strong>Scope</strong>');
  await expect(surface).toBeFocused();
  await page.keyboard.press('ControlOrMeta+i');
  await expect.poll(() => html(page)).toContain('<em>');
  await page.keyboard.press('ControlOrMeta+b');
  await expect.poll(() => html(page)).not.toContain('<strong>');
  await modal.getByRole('button', { name: 'Heading 2' }).click();
  await expect.poll(() => html(page)).toContain('<h2>');
  // Lit's development build announces itself; a published page does not.
  expect(problems.filter((line) => !line.startsWith('Lit is in dev mode'))).toEqual([]);
});

test('Tab moves through toolbar, text and modal buttons without leaving the modal', async ({ page }) => {
  await page.goto(URL);
  const { surface } = await openEditor(page);
  await surface.click();
  const seen = new Set<string>();
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press('Tab');
    seen.add(await focused(page));
    expect(
      await page.evaluate(() => document.activeElement?.closest('war-modal') !== null),
    ).toBe(true);
  }
  expect([...seen]).toEqual(expect.arrayContaining(['Proposal text', 'Save', 'Bold']));
});

test('Escape in the text closes the modal, returns focus and keeps the text', async ({ page }) => {
  await page.goto(URL);
  const opened = await openEditor(page);
  await opened.surface.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' and price');
  await page.keyboard.press('Escape');
  await expect(opened.dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Edit proposal' })).toBeFocused();
  const again = await openEditor(page);
  await expect(again.surface).toContainText('Scope and price');
});
