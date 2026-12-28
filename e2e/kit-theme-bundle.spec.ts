/** The kit `theme` of every component that takes it, in a browser, bundled. */
import { expect, test, type Page } from '@playwright/test';
import {
  BUNDLERS,
  COMPONENTS,
  loadKit,
  mountKit,
  openKit,
  readColours,
  type Files,
} from './kit-theme-app.js';

type Scheme = 'light' | 'dark';

const KEYS = [
  'surface',
  'on-surface',
  'primary',
  'on-primary',
  'secondary',
  'danger',
  'warning',
  'success',
  'info',
  'border',
  'border-subtle',
  'focus-ring',
  'disabled',
  'on-disabled',
];
const TOKENS = `<style>:root{${KEYS.map(
  (key, index) =>
    `--war-color-${key}:rgb(${index + 1}, ${100 + index}, ${200 - index})`,
).join(';')}}</style>`;

async function read(page: Page, name: string, theme?: string, around?: string) {
  await mountKit(page, name, theme, around);
  return readColours(page, name);
}

/** The colours of a page that sets nothing, per system scheme. */
async function readDefaults(page: Page, name: string) {
  const found = {} as Record<Scheme, string[]>;
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    found[scheme] = await read(page, name);
  }
  expect(found.light.length).toBeGreaterThan(0);
  expect(found.light).not.toEqual(found.dark);
  return found;
}

for (const bundler of BUNDLERS)
  test.describe(bundler, () => {
    let files: Files;
    test.beforeAll(async () => {
      files = await loadKit(bundler);
    });

    for (const name of Object.keys(COMPONENTS)) {
      test(`war-${name} draws the theme asked for`, async ({ page }) => {
        test.setTimeout(180_000);
        await openKit(page, files, name);
        const defaults = await readDefaults(page, name);
        for (const system of ['light', 'dark'] as const) {
          await page.emulateMedia({
            colorScheme: system,
            reducedMotion: 'reduce',
          });
          for (const theme of ['light', 'dark', 'auto', 'unset'])
            for (const around of ['light', 'dark', 'none']) {
              const expected =
                theme === 'light' || theme === 'dark'
                  ? theme
                  : around === 'none'
                    ? system
                    : (around as Scheme);
              expect
                .soft(
                  await read(page, name, theme, around),
                  `${system} system, theme ${theme}, section ${around}`,
                )
                .toEqual(defaults[expected]);
              if (test.info().errors.length) return;
            }
        }
      });

      test(`war-${name} follows a section that switches its theme`, async ({
        page,
      }) => {
        await openKit(page, files, name);
        const defaults = await readDefaults(page, name);
        await mountKit(page, name, 'unset', 'light');
        for (const attribute of ['data-war-theme', 'data-theme'])
          for (const theme of ['dark', 'light', null]) {
            await page.evaluate(
              ([tag, key, value]) => {
                const section = document.querySelector(
                  `war-${tag}`,
                )!.parentElement!;
                section.removeAttribute('data-war-theme');
                section.removeAttribute('data-theme');
                if (value) section.setAttribute(key!, value);
              },
              [name, attribute, theme] as const,
            );
            // The system stays dark after `readDefaults`.
            await expect
              .poll(() => readColours(page, name), `${attribute} ${theme}`)
              .toEqual(defaults[(theme ?? 'dark') as Scheme]);
          }
      });

      test(`war-${name} keeps the colour tokens of the page`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await openKit(page, files, name, TOKENS);
        const plain = await read(page, name);
        for (const system of ['light', 'dark'] as const) {
          await page.emulateMedia({
            colorScheme: system,
            reducedMotion: 'reduce',
          });
          for (const theme of ['light', 'dark'])
            expect(await read(page, name, theme), `${system} ${theme}`).toEqual(
              plain,
            );
        }
      });

      test(`war-${name} follows a theme changed while running`, async ({
        page,
      }) => {
        await openKit(page, files, name);
        const defaults = await readDefaults(page, name);
        await mountKit(page, name);
        for (const theme of ['light', 'dark', 'auto'] as const) {
          await page.locator(`war-${name}`).evaluate((el, value) => {
            (el as unknown as { theme: string }).theme = value;
          }, theme);
          // The system stays dark after `readDefaults`.
          await expect
            .poll(() => readColours(page, name))
            .toEqual(defaults[theme === 'auto' ? 'dark' : theme]);
        }
      });
    }
  });
