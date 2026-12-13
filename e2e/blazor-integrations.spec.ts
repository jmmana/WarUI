import { expect, test, type Page } from '@playwright/test';

// The pages in dotnet/samples, run by a real Blazor runtime in both modes.
const hosts = {
  'Blazor Server': 'http://127.0.0.1:5181',
  'Blazor WebAssembly': 'http://127.0.0.1:5182',
};

const model = (page: Page, name: string) =>
  page.getByLabel(`${name} model`, { exact: true });
const section = (page: Page, name: string) =>
  page.getByRole('region', { name, exact: true });

for (const [host, url] of Object.entries(hosts)) {
  test.describe(host, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`${url}/integrations`);
      // The bound value of the uploader arrives once Blazor is interactive.
      await expect(model(page, 'File uploader')).toHaveText('["srv-1"]', {
        timeout: 60_000,
      });
    });

    test('binds list, range and text values', async ({ page }) => {
      await section(page, 'List box')
        .getByRole('option', { name: 'Pear' })
        .click();
      await expect(model(page, 'List box')).toContainText('pear');
      await section(page, 'Range slider').getByRole('slider').first().focus();
      await page.keyboard.press('ArrowRight');
      await expect(model(page, 'Range slider')).toHaveText('[21,60]');
      await section(page, 'Input group')
        .getByRole('textbox', { name: 'Website' })
        .fill('warui.dev');
      await section(page, 'Input group')
        .getByRole('textbox', { name: 'Website' })
        .press('Tab');
      await expect(model(page, 'Input group')).toContainText('warui.dev');
    });

    test('raises the candlestick chart candle click in C#', async ({
      page,
    }) => {
      await expect(model(page, 'Candlestick chart')).toHaveText('none');
      await section(page, 'Candlestick chart')
        .locator('.mark[data-key="2026-01-06T00:00:00.000Z"]')
        .click();
      await expect(model(page, 'Candlestick chart')).toHaveText(
        '2026-01-06T00:00:00.000Z',
      );
    });

    test('raises the image comparer change in C#', async ({ page }) => {
      await expect(model(page, 'Image comparer')).toHaveText('0');
      const divider = section(page, 'Image comparer').getByRole('slider');
      await divider.focus();
      await page.keyboard.press('ArrowRight');
      await expect(model(page, 'Image comparer')).toHaveText('1');
    });

    test('raises the image viewer change in C#', async ({ page }) => {
      await expect(model(page, 'Image viewer')).toHaveText('0');
      await section(page, 'Image viewer')
        .getByRole('button', { name: 'Next image' })
        .click();
      await expect(model(page, 'Image viewer')).toHaveText('1');
    });

    test('raises the scatter chart point click in C#', async ({ page }) => {
      await expect(model(page, 'Scatter chart')).toHaveText('none');
      await section(page, 'Scatter chart')
        .locator('.mark[data-key="Bo"]')
        .click();
      await expect(model(page, 'Scatter chart')).toHaveText('Bo');
    });

    test('binds the lightbox and the tour', async ({ page }) => {
      for (const [name, trigger] of [
        ['Lightbox', 'View photo'],
        ['Tour', 'Start tour'],
      ] as const) {
        await page.getByRole('button', { name: trigger }).click();
        await expect(model(page, name)).toHaveText('open');
        if (name === 'Tour') {
          await expect(page.getByText('Rendered by Blazor')).toBeVisible();
          await page
            .getByRole('button', { name: 'Close', exact: true })
            .click();
        } else await page.keyboard.press('Escape');
        await expect(model(page, name)).toHaveText('closed');
      }
    });

    test('renders the file template and follows a removal', async ({
      page,
    }) => {
      const uploader = section(page, 'File uploader');
      await expect(uploader.getByText('From the server')).toBeVisible();
      await uploader.getByRole('button', { name: /remove/i }).click();
      await expect(model(page, 'File uploader')).toHaveText('[]');
    });

    test('binds the open state of the menus and the dial', async ({ page }) => {
      const dropdown = section(page, 'Dropdown button');
      await dropdown
        .getByRole('button', { name: 'Actions', exact: true })
        .click();
      await expect(model(page, 'Dropdown button')).toContainText('open');
      await page.getByRole('menuitem', { name: 'Archive' }).click();
      await expect(model(page, 'Dropdown button')).toHaveText('closed archive');

      const split = section(page, 'Split button');
      await split.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(model(page, 'Split button')).toHaveText('closed 1');
      await split.getByRole('button').last().click();
      await expect(model(page, 'Split button')).toContainText('open');
      await page.keyboard.press('Escape');
      await expect(model(page, 'Split button')).toContainText('closed');

      await section(page, 'Speed dial')
        .getByRole('button', { name: 'Create' })
        .click();
      await expect(model(page, 'Speed dial')).toHaveText('open');
      // WebKit does not focus a clicked button, so press the key on it.
      await section(page, 'Speed dial')
        .getByRole('button', { name: 'Create' })
        .press('Escape');
      await expect(model(page, 'Speed dial')).toHaveText('closed');
    });

    test('binds the sizes of the splitter', async ({ page }) => {
      const splitter = section(page, 'Splitter');
      await splitter.getByRole('separator').first().focus();
      await page.keyboard.press('ArrowRight');
      await expect(model(page, 'Splitter')).toContainText('%');
    });

    test('binds the currency amount as an exact decimal', async ({ page }) => {
      const field = section(page, 'Currency input').getByRole('spinbutton');
      await field.fill('1234.56');
      await field.blur();
      await expect(model(page, 'Currency input')).toHaveText('1234.56 0');
      await field.click();
      await field.fill('0.10');
      await field.blur();
      await expect(model(page, 'Currency input')).toHaveText('0.1 0');
    });

    test('binds the active slide of the carousel and moves it from C#', async ({
      page,
    }) => {
      const carousel = section(page, 'Carousel');
      await expect(model(page, 'Carousel')).toHaveText('0 0');
      await carousel.getByRole('button', { name: /next/i }).first().click();
      await expect(model(page, 'Carousel')).toHaveText('1 1');
      await carousel.getByRole('button', { name: 'Move from C#' }).click();
      await expect(model(page, 'Carousel')).toHaveText('2 2');
    });

    test('binds the section of the anchor', async ({ page }) => {
      await section(page, 'Anchor')
        .getByRole('link', { name: 'Usage' })
        .click();
      await expect(model(page, 'Anchor')).toHaveText('usage');
    });
  });
}
