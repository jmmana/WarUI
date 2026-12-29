/** DASH-A09 lock buttons and edit toolbar of the editing rules, in the bundled element. */
import { expect, test } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

test('the lock button locks its panel and the toolbar lives in edit mode', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(async () => {
    const el = document.createElement('war-dashboard-layout') as HTMLElement & {
      items: unknown[];
    };
    el.style.display = 'block';
    el.items = [{ id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2 }];
    const bar = document.createElement('div');
    bar.id = 'bar';
    bar.innerHTML = '<button>Add</button><button>Done</button>';
    document.body.append(bar, el);
    const url = '/bundled-app/dashboard-editing.js';
    const module = await import(/* @vite-ignore */ url);
    const editing = module.createDashboardEditing(el, {
      showLockButton: true,
      toolbar: bar,
    });
    Object.assign(window, { editing });
  });
  const bar = page.locator('#bar');
  const lock = page.getByRole('button', { name: 'Lock Sales' });
  await expect(bar).toHaveCount(0);
  await expect(lock).toHaveCount(0);
  await page.evaluate("window.editing.applyMode('edit')");
  await expect(bar).toBeVisible();
  await page.getByRole('button', { name: 'Add' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Done' })).toBeFocused();
  await expect(lock).toHaveAttribute('aria-pressed', 'false');
  await lock.click();
  await expect(lock).toHaveAttribute('aria-pressed', 'true');
  await expect(tile(page, 'a')).toHaveAttribute('data-locked', '');
  await expect(tile(page, 'a').locator('.handle')).toHaveCount(0);
  await lock.click();
  await expect(tile(page, 'a').locator('.handle')).toHaveCount(1);
  await page.evaluate("window.editing.applyMode('view')");
  await expect(bar).toHaveCount(0);
  await expect(lock).toHaveCount(0);
});

test('toolbar fields keep their keys, direction counts and focus is not lost', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(async () => {
    const el = document.createElement('war-dashboard-layout') as HTMLElement & {
      items: unknown[];
      editable: boolean;
    };
    el.style.display = 'block';
    el.items = [{ id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2 }];
    el.editable = true;
    const bar = document.createElement('div');
    bar.id = 'bar';
    bar.dir = 'rtl';
    bar.innerHTML =
      '<button>Add</button><input aria-label="Name" value="abc"><fieldset disabled><input aria-label="Off"></fieldset><button id="done">Done</button>';
    document.body.append(bar, el);
    const url = '/bundled-app/dashboard-editing.js';
    const module = await import(/* @vite-ignore */ url);
    const editing = module.createDashboardEditing(el, {
      toolbar: bar,
      lockLevel: 'size',
      showLockButton: true,
    });
    bar
      .querySelector('#done')!
      .addEventListener('click', () => void editing.applyMode('view'));
  });
  const bar = page.locator('#bar');
  await expect(bar).toHaveAttribute('aria-label', 'Dashboard edit tools');
  const add = page.getByRole('button', { name: 'Add' });
  const name = page.getByRole('textbox', { name: 'Name' });
  const done = page.getByRole('button', { name: 'Done' });
  // Backwards from the last one passes over the disabled fieldset.
  await done.focus();
  await page.keyboard.press('ArrowRight');
  await expect(name).toBeFocused();
  await add.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(name).toBeFocused();
  await name.evaluate((node: HTMLInputElement) => node.setSelectionRange(3, 3));
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Home');
  await expect(name).toBeFocused();
  expect(
    await name.evaluate((node: HTMLInputElement) => node.selectionStart),
  ).toBe(0);
  await page.getByRole('button', { name: 'Lock Sales' }).click();
  await expect(tile(page, 'a').locator('.handle')).toHaveCount(0);
  await done.focus();
  await page.keyboard.press('Enter');
  await expect(bar).toHaveCount(0);
  await expect(tile(page, 'a')).toBeFocused();
});
