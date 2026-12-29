/** The dashboard of the DASH-A10 keyboard spec, and what it reads from the page. */
import { expect, type Locator, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

const HEAD =
  '<style>body{padding:40px}war-dashboard-layout{display:block;width:960px}</style>';

export async function mount(page: Page) {
  await open(page, HEAD);
  await page.evaluate(async () => {
    const el = document.createElement('war-dashboard-layout') as HTMLElement & {
      items: unknown[];
    };
    el.items = [
      { id: 'a', title: 'Sales', x: 0, y: 0, w: 4, h: 2 },
      { id: 'b', title: 'Orders', x: 4, y: 0, w: 3, h: 2 },
      { id: 'c', title: 'Stock', x: 0, y: 2, w: 4, h: 2 },
    ];
    const input = document.createElement('input');
    input.slot = 'slot-a';
    input.setAttribute('aria-label', 'Filter');
    el.append(input);
    const make = (text: string) =>
      Object.assign(document.createElement('button'), { textContent: text });
    document.body.replaceChildren(make('Before'), el, make('After'));
    const url = '/bundled-app/dashboard-keyboard.js';
    const module = await import(/* @vite-ignore */ url);
    module.createDashboardKeyboard(el);
  });
  await expect(tile(page, 'a')).toHaveAttribute('tabindex', '0');
  await page.getByRole('button', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await expect(tile(page, 'a')).toBeFocused();
}

export const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) await page.keyboard.press(key);
};

export const place = (page: Page, id: string) =>
  page.evaluate((panel) => {
    const el = document.querySelector('war-dashboard-layout') as unknown as {
      getPanel(id: string): { x: number; y: number; w: number; h: number };
    };
    const { x, y, w, h } = el.getPanel(panel);
    return [x, y, w, h];
  }, id);

/** Every announced or visible text is a sentence, not a key or an unfilled slot. */
export async function expectSentences(page: Page) {
  const texts = await page.evaluate(() => {
    const root = document.querySelector('war-dashboard-layout')!.shadowRoot!;
    const nodes = [
      ...root.querySelectorAll('*:not(style)'),
      ...document.querySelectorAll('[data-war-live-region]'),
    ];
    return nodes.flatMap((node) => [
      ...[
        'aria-label',
        'aria-description',
        'aria-roledescription',
        'title',
      ].map((name) => node.getAttribute(name) ?? ''),
      ...[...node.childNodes]
        .filter((child) => child.nodeType === 3)
        .map((child) => child.textContent ?? ''),
    ]);
  });
  expect(texts.filter((text) => /\bdash[A-Z]\w*|\{\w+\}/.test(text))).toEqual(
    [],
  );
}

export const spoken = (page: Page) =>
  page.locator('[data-war-live-region="polite"]');

/** The focus outline of a panel, and whether something cuts it off. */
export const getRing = (panel: Locator) =>
  panel.evaluate((node) => {
    const style = getComputedStyle(node);
    const width = parseFloat(style.outlineWidth);
    const out = Math.max(0, width + parseFloat(style.outlineOffset));
    const box = node.getBoundingClientRect();
    let isClipped = box.left - out < 0 || box.top - out < 0;
    for (
      let up: Node | null = node.parentNode;
      up;
      up = up.parentNode ?? (up as ShadowRoot).host
    ) {
      if (
        !(up instanceof Element) ||
        getComputedStyle(up).overflow === 'visible'
      )
        continue;
      if (up === document.documentElement || up === document.body) continue;
      const clip = up.getBoundingClientRect();
      isClipped ||=
        box.left - out < clip.left - 0.5 ||
        box.top - out < clip.top - 0.5 ||
        box.right + out > clip.right + 0.5 ||
        box.bottom + out > clip.bottom + 0.5;
    }
    return { style: style.outlineStyle, width, isClipped };
  });
