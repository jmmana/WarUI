import { expect, type Page } from '@playwright/test';

/**
 * The demo of a docs page is mounted, and every war-* element in it, shadow roots included, is
 * defined and updated. Use it instead of `networkidle`: Firefox can lose that signal on a page
 * that loads hundreds of files, although every request has finished.
 */
export async function waitForDemo(page: Page, tag: string): Promise<void> {
  await expect(page.locator(`#preview ${tag}`).first()).toBeAttached();
  await expect(page.locator('[data-demo-status]')).toBeHidden();
  await page.waitForFunction(async () => {
    type Updating = Element & {
      updateComplete?: Promise<unknown>;
      isUpdatePending?: boolean;
    };
    const elements = (root: ParentNode): Updating[] =>
      [...root.querySelectorAll<Updating>('*')].flatMap((element) => [
        ...(element.localName.startsWith('war-') ? [element] : []),
        ...(element.shadowRoot ? elements(element.shadowRoot) : []),
      ]);
    const preview = document.querySelector('#preview')!;
    const before = elements(preview);
    if (before.some((element) => !element.matches(':defined'))) return false;
    await Promise.all(before.map((element) => element.updateComplete));
    await new Promise((next) =>
      requestAnimationFrame(() => requestAnimationFrame(next)),
    );
    // An update can mount more elements, so two passes must see the same ones at rest.
    const after = elements(preview);
    return (
      after.length === before.length &&
      after.every(
        (element, i) => element === before[i] && !element.isUpdatePending,
      )
    );
  });
}
