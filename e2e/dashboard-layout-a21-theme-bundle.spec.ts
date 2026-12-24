/** Theme matrix of the dashboard (DASH-A21 F07/F18) in a browser, bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

type Scheme = 'light' | 'dark';

const THEMES = ['light', 'dark', 'auto', 'unset'] as const;
/** Themed sections around the element, outermost first. */
const ANCESTORS = [
  'light',
  'dark',
  'none',
  'light>dark',
  'dark>light',
] as const;
const TOKENS = `<style>:root{--war-color-surface:rgb(1, 2, 3);
  --war-color-on-surface:rgb(4, 5, 6);--war-color-border:rgb(7, 8, 9)}</style>`;

async function mount(page: Page, theme: string, ancestor: string) {
  await page.evaluate(
    async ([own, around]) => {
      const el = document.createElement('war-dashboard-layout');
      Object.assign(el, {
        items: [{ id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 }],
      });
      if (own !== 'unset') el.setAttribute('theme', own!);
      const outer = document.createElement('section');
      outer.style.width = '960px';
      let inner = outer;
      for (const name of around === 'none' ? [] : around!.split('>')) {
        const section = document.createElement('section');
        section.setAttribute('data-war-theme', name);
        inner.append(section);
        inner = section;
      }
      inner.append(el);
      document.body.replaceChildren(outer);
      await (el as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
    },
    [theme, ancestor],
  );
  await expect(tile(page, 'a')).toBeVisible();
}

/** Background, text and border colour of the panel. */
const colours = (page: Page) => () =>
  tile(page, 'a').evaluate((node) => {
    const style = getComputedStyle(node);
    return [style.backgroundColor, style.color, style.borderTopColor].join('/');
  });

/** The colours of a page that sets nothing, per system scheme. */
async function readDefaults(page: Page) {
  const found = {} as Record<Scheme, string>;
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await mount(page, 'unset', 'none');
    found[scheme] = await colours(page)();
  }
  expect(found.light).not.toBe(found.dark);
  return found;
}

for (const system of ['light', 'dark'] as const) {
  test(`theme, then ancestor, then a ${system} system`, async ({ page }) => {
    await open(page);
    const defaults = await readDefaults(page);
    await page.emulateMedia({ colorScheme: system });
    const wrong: string[] = [];
    for (const theme of THEMES)
      for (const ancestor of ANCESTORS) {
        await mount(page, theme, ancestor);
        const expected =
          theme === 'light' || theme === 'dark'
            ? theme
            : ancestor === 'none'
              ? system
              : (ancestor.split('>').at(-1) as Scheme);
        const found = await colours(page)();
        if (found !== defaults[expected])
          wrong.push(`theme ${theme}, ancestor ${ancestor}: ${found}`);
      }
    expect(wrong).toEqual([]);
  });

  test(`page colour tokens win on a ${system} system`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await open(page, TOKENS);
    for (const theme of THEMES)
      for (const ancestor of ANCESTORS) {
        await mount(page, theme, ancestor);
        expect(await colours(page)(), `${theme}/${ancestor}`).toBe(
          'rgb(1, 2, 3)/rgb(4, 5, 6)/rgb(7, 8, 9)',
        );
      }
  });

  test(`follows a theme changed on a ${system} system`, async ({ page }) => {
    await open(page);
    const defaults = await readDefaults(page);
    await page.emulateMedia({ colorScheme: system });
    await mount(page, 'unset', 'none');
    const element = page.locator('war-dashboard-layout');
    for (const theme of ['light', 'dark', 'light', 'auto', 'dark', 'auto']) {
      await element.evaluate((el, name) => {
        (el as unknown as { setTheme(value: string): void }).setTheme(name);
      }, theme);
      const expected = theme === 'auto' ? system : (theme as Scheme);
      await expect.poll(colours(page)).toBe(defaults[expected]);
    }
  });
}
