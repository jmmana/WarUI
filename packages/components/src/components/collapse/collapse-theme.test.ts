import { afterEach, expect, test } from 'vitest';
import { WarCollapse } from './war-collapse.js';
import {
  collapseTokens,
  contrastRatio,
  createTheme,
  parseHex,
  resolveScopedTheme,
} from './collapse-theme.js';

afterEach(() => {
  document.body.replaceChildren();
});

const parts = (...p: string[]) => `#${p.join('')}`;

async function mount(
  init: Partial<WarCollapse> = {},
  parent: HTMLElement = document.body,
) {
  const element = Object.assign(new WarCollapse(), { duration: 0 }, init);
  element.textContent = 'Panel content';
  parent.append(element);
  await element.updateComplete;
  return element;
}

test('COLL-A06-F07 builds a full theme from few brand values as plain tokens', () => {
  const theme = createTheme({
    brand: parts('0f', '76', '6e'),
    radius: 12,
    font: 'Georgia, serif',
  });
  expect(theme.valid).toBe(true);
  expect(Object.keys(theme.tokens)).toEqual(
    expect.arrayContaining([
      '--war-collapse-fill',
      '--war-collapse-text',
      '--war-collapse-stroke',
      '--war-collapse-panel-fill',
      '--war-collapse-focus-color',
      '--war-collapse-radius',
      '--war-collapse-font-family',
    ]),
  );
  expect(theme.tokens['--war-collapse-radius']).toBe('12px');
  expect(theme.css).toContain('--war-collapse-fill:');
  expect(theme.css).not.toContain('<');
});

test('COLL-A06-F07 checks contrast and repairs very light, mid and dark brands', () => {
  for (const brand of [
    parts('ff', 'ff', '99'),
    parts('80', '80', '80'),
    parts('00', '00', '40'),
    parts('fff'),
  ]) {
    const theme = createTheme({ brand });
    expect(theme.contrast.map((item) => item.state)).toEqual([
      'trigger',
      'panel',
      'focus-ring',
    ]);
    for (const item of theme.contrast) expect(item.passes).toBe(true);
    const fill = parseHex(theme.tokens['--war-collapse-fill']);
    const text = parseHex(theme.tokens['--war-collapse-text']);
    expect(contrastRatio(fill as never, text as never)).toBeGreaterThanOrEqual(
      4.5,
    );
  }
  expect(createTheme({ brand: parts('80', '80', '80') }).adjusted).toBe(true);
});

test('COLL-A06-F07 falls back safely on invalid input and applies brand without inline styles', async () => {
  const bad = createTheme({
    brand: 'not a color',
    radius: 'url(x)',
    font: 'a;b{',
  });
  expect(bad.valid).toBe(false);
  expect(bad.tokens['--war-collapse-radius']).toBeUndefined();
  expect(bad.tokens['--war-collapse-font-family']).toBeUndefined();
  const element = await mount({ brand: parts('0f', '76', '6e') });
  const root = element.shadowRoot as ShadowRoot;
  const adopted = Array.isArray(root.adoptedStyleSheets)
    ? root.adoptedStyleSheets.length
    : 0;
  const fallback = root.querySelector('style');
  expect(adopted > 0 || fallback !== null).toBe(true);
  expect(element.style.getPropertyValue('--war-collapse-fill')).toBe('');
  element.brand = undefined;
  await element.updateComplete;
  expect(root.querySelector('style[nonce]')).toBeNull();
});

test('COLL-A06-F12 exports every token as plain text, including brand values', async () => {
  const sources = [WarCollapse.styles ?? []]
    .flat(5)
    .map((sheet) => (sheet as unknown as { cssText: string }).cssText);
  const used = new Set(sources.join('\n').match(/--war-collapse-[a-z-]+/g));
  used.delete('--war-collapse-min-size');
  const exported = WarCollapse.exportTokens();
  for (const name of used) expect(exported, name).toContain(`${name}:`);
  expect(Object.keys(collapseTokens).length).toBe(exported.split('\n').length);
  const element = await mount({ brand: parts('0f', '76', '6e') });
  expect(element.exportTokens()).toContain(
    createTheme({ brand: parts('0f', '76', '6e') }).tokens[
      '--war-collapse-fill'
    ],
  );
});

test('COLL-A06-F12 needs no inline style attributes in markup and carries a nonce on the fallback', async () => {
  const element = await mount();
  expect(element.shadowRoot?.innerHTML).not.toMatch(
    /<style[^>]*>[^<]*--war-collapse-fill/,
  );
  const original = Object.getOwnPropertyDescriptor(
    ShadowRoot.prototype,
    'adoptedStyleSheets',
  );
  Object.defineProperty(ShadowRoot.prototype, 'adoptedStyleSheets', {
    get: () => undefined,
    set: () => undefined,
    configurable: true,
  });
  try {
    const legacy = new WarCollapse();
    legacy.nonce = 'abc123';
    legacy.brand = parts('0f', '76', '6e');
    document.body.append(legacy);
    await legacy.updateComplete;
    const style = legacy.shadowRoot?.querySelector('style[nonce]');
    expect(style?.getAttribute('nonce')).toBe('abc123');
  } finally {
    if (original)
      Object.defineProperty(
        ShadowRoot.prototype,
        'adoptedStyleSheets',
        original,
      );
    else Reflect.deleteProperty(ShadowRoot.prototype, 'adoptedStyleSheets');
  }
});

test('COLL-A06-F11 follows the nearest data-theme region, with nested overrides', async () => {
  const outer = document.createElement('section');
  outer.dataset.theme = 'dark';
  const inner = document.createElement('div');
  inner.dataset.theme = 'light';
  outer.append(inner);
  document.body.append(outer);
  const dark = await mount({}, outer);
  const light = await mount({}, inner);
  expect(dark.scopedTheme).toBe('dark');
  expect(light.scopedTheme).toBe('light');
  const own = await mount({ theme: 'high-contrast' }, outer);
  expect(own.theme).toBe('high-contrast');
  expect(await mount()).toHaveProperty('scopedTheme', undefined);
});

test('COLL-A06-F11 reacts to dynamic changes, ignores unknown values and writes nothing global', async () => {
  const region = document.createElement('div');
  region.dataset.theme = 'bogus';
  document.body.append(region);
  const element = await mount({}, region);
  expect(element.scopedTheme).toBeUndefined();
  region.dataset.theme = 'dark';
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(element.scopedTheme).toBe('dark');
  expect(document.documentElement.hasAttribute('scoped-theme')).toBe(false);
  expect(document.body.getAttribute('data-theme')).toBeNull();
  element.remove();
  region.dataset.theme = 'light';
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(element.scopedTheme).toBe('dark');
});

test('COLL-A06-F11 teleported parts inherit from their owner through shadow roots and slots', async () => {
  const region = document.createElement('div');
  region.dataset.theme = 'high-contrast';
  region.id = 'owner';
  document.body.append(region);
  const portal = document.createElement('div');
  portal.dataset.themeOwner = 'owner';
  document.body.append(portal);
  const teleported = await mount({}, portal);
  expect(teleported.scopedTheme).toBe('high-contrast');
  const host = document.createElement('div');
  host.dataset.theme = 'dark';
  const shadow = host.attachShadow({ mode: 'open' });
  document.body.append(host);
  const inShadow = await mount({}, shadow as unknown as HTMLElement);
  expect(resolveScopedTheme(inShadow).theme).toBe('dark');
  expect(resolveScopedTheme(inShadow).roots.size).toBeGreaterThan(1);
});
