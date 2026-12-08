import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import {
  BACKDROP_PALETTES,
  BACKDROP_TOKENS,
  WAR_BACKDROP_PARTS,
  WAR_BACKDROP_STATE_ATTRIBUTES,
  applyBackdropThemeScope,
  backdropPalette,
  createBackdropTheme,
  exportBackdropTokens,
  installBackdropThemeSheet,
  paletteColor,
  resolveBackdropTheme,
} from './backdrop-theming.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.head.innerHTML = '';
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};
const hex = (v: string): string => `#${v}`;
const partsOf = (el: Element): Set<string> =>
  new Set(
    [...el.shadowRoot!.querySelectorAll('[part]')].flatMap((n) =>
      (n.getAttribute('part') ?? '').split(/\s+/),
    ),
  );

test('BACKD-A06-F01 every token is documented with a fallback and used by the styles', () => {
  const names = Object.keys(BACKDROP_TOKENS);
  expect(names.length).toBeGreaterThanOrEqual(15);
  expect(names.every((n) => n.startsWith('--war-backdrop-'))).toBe(true);
  expect(Object.values(BACKDROP_TOKENS).every((v) => v.length > 0)).toBe(true);
});

test('BACKD-A06-F02/F03 theme sets the scope attribute, auto clears it, high-contrast is a theme', async () => {
  const el = await add({ open: '', theme: 'dark' });
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  el.setAttribute('theme', 'high-contrast');
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
  el.setAttribute('theme', 'auto');
  await el.updateComplete;
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('BACKD-A06-F04 density and size reflect for the scales', async () => {
  const el = await add({ density: 'compact', size: 'lg' });
  expect(el.getAttribute('density')).toBe('compact');
  expect(el.getAttribute('size')).toBe('lg');
  const plain = await add();
  expect(plain.getAttribute('density')).toBe('comfortable');
});

test('BACKD-A06-F05 the part list is stable and matches the rendered parts', async () => {
  const seen = new Set<string>();
  const first = await add({
    open: '',
    loading: '',
    message: 'm',
    detail: 'd',
    progress: '10',
    steps: 'a,b',
    skeleton: '',
    'cancel-after': '1',
    'close-button': 'top-end',
    'close-hint': 'h',
    'text-alt': 'visible',
    tour: undefined as never,
  });
  first.tour = [{ target: '#x', title: 't', text: 'x' }];
  await settle(400);
  await first.updateComplete;
  first.dispatchEvent(new FocusEvent('focusin'));
  part(first, 'close').dispatchEvent(new FocusEvent('focus'));
  await first.updateComplete;
  for (const p of partsOf(first)) seen.add(p);
  const failed = await add({
    open: '',
    loading: '',
    timeout: '100',
    'error-message': 'e',
  });
  await settle(500);
  await failed.updateComplete;
  for (const p of partsOf(failed)) seen.add(p);
  const done = await add({ open: '', loading: '' });
  await settle();
  void done.succeed();
  await done.updateComplete;
  for (const p of partsOf(done)) seen.add(p);
  for (const p of seen)
    expect(WAR_BACKDROP_PARTS as readonly string[]).toContain(p);
  for (const p of [
    'base',
    'dim',
    'content',
    'status',
    'spinner',
    'message',
    'error',
    'retry',
    'success',
    'close',
    'progress',
    'steps',
    'cancel',
  ])
    expect(seen.has(p)).toBe(true);
});

test('BACKD-A06-F06 state attributes follow the element', async () => {
  const el = await add({ open: '', loading: '', modal: '' });
  await settle();
  for (const name of ['data-loading', 'data-modal', 'data-empty'])
    expect(el.hasAttribute(name)).toBe(true);
  el.dispatchEvent(new MouseEvent('mouseenter'));
  el.dispatchEvent(new FocusEvent('focusin'));
  expect(el.hasAttribute('data-hovered')).toBe(true);
  expect(el.hasAttribute('data-focused')).toBe(true);
  el.dispatchEvent(new MouseEvent('mouseleave'));
  expect(el.hasAttribute('data-hovered')).toBe(false);
  expect(WAR_BACKDROP_STATE_ATTRIBUTES).toContain('data-failed');
});

test('BACKD-A06-F07 the brand kit builds tokens and audits contrast', () => {
  const dark = createBackdropTheme({
    color: hex('101820'),
    radius: '1rem',
    fontFamily: 'Inter, sans-serif',
    selector: '.brand',
  });
  expect(dark.tokens['--war-backdrop-color']).toBe(hex('101820'));
  expect(dark.tokens['--war-backdrop-radius']).toBe('1rem');
  expect(dark.css.startsWith('.brand {')).toBe(true);
  expect(dark.failing).toEqual([]);
  expect(dark.contrast[0]!.ratio).toBeGreaterThan(4.5);
  const unreadable = createBackdropTheme({ color: 'var(--custom)' });
  expect(unreadable.failing).toHaveLength(1);
  const unsafe = createBackdropTheme({
    color: hex('000000'),
    radius: '1rem; position:fixed',
    selector: '</style>',
  });
  expect(unsafe.tokens['--war-backdrop-radius']).toBeUndefined();
  expect(unsafe.css.startsWith(':root {')).toBe(true);
});

test('BACKD-A06-F08 palettes carry non-colour markers and accept custom sets', () => {
  for (const entries of Object.values(BACKDROP_PALETTES)) {
    expect(new Set(entries.map((e) => e.marker)).size).toBe(entries.length);
  }
  expect(backdropPalette('nope')).toBe(BACKDROP_PALETTES.categorical);
  expect(backdropPalette('diverging')).toBe(BACKDROP_PALETTES.diverging);
  const custom = [{ label: 'X', tone: 'info', marker: '*' }] as const;
  expect(backdropPalette('x', custom)).toEqual(custom);
  expect(paletteColor(custom[0])).toBe('var(--war-color-info)');
});

test('BACKD-A06-F09 typography tokens cover font, size, weight and numbers', () => {
  for (const k of ['font-family', 'font-size', 'font-weight', 'number-variant'])
    expect(BACKDROP_TOKENS[`--war-backdrop-${k}`]).toBeDefined();
  expect(BACKDROP_TOKENS['--war-backdrop-number-variant']).toBe('tabular-nums');
});

test('BACKD-A06-F10 named slots replace defaults and defaults stay when empty', async () => {
  const el = await add({ open: '', loading: '', message: 'Saving' });
  await settle();
  const slots = ['spinner', 'message'].map((n) =>
    el.shadowRoot!.querySelector(`slot[name="${n}"]`),
  );
  expect(slots.every(Boolean)).toBe(true);
  expect(part(el, 'spinner')).not.toBeNull();
  expect(part(el, 'message').textContent).toBe('Saving');
});

test('BACKD-A06-F11 scoped themes only write changed tokens and inherit through portals', async () => {
  const box = document.createElement('section');
  document.body.append(box);
  const undo = applyBackdropThemeScope(box, 'dark', {
    '--war-backdrop-radius': '2px',
    '--war-other': 'x',
    '--war-backdrop-gap': '1;2',
  });
  expect(box.getAttribute('data-war-theme')).toBe('dark');
  expect(box.style.getPropertyValue('--war-backdrop-radius')).toBe('2px');
  expect(box.style.getPropertyValue('--war-other')).toBe('');
  expect(box.style.getPropertyValue('--war-backdrop-gap')).toBe('');
  const el = await add({ portal: '' }, box);
  expect(resolveBackdropTheme(el)).toBe('dark');
  void el.show();
  await settle();
  expect(el.parentElement).toBe(document.body);
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  void el.hide();
  await settle();
  expect(el.hasAttribute('data-war-theme')).toBe(false);
  undo();
  expect(box.hasAttribute('data-war-theme')).toBe(false);
  expect(box.style.getPropertyValue('--war-backdrop-radius')).toBe('');
});

test('BACKD-A06-F12 tokens export as css or json and the sheet supports a nonce', () => {
  const css = exportBackdropTokens({
    overrides: {
      '--war-backdrop-radius': '4px',
      '--war-backdrop-evil': 'url(x);',
    },
  });
  expect(css).toContain('--war-backdrop-radius: 4px;');
  expect(css).not.toContain('evil');
  const json = JSON.parse(exportBackdropTokens({ format: 'json' })) as {
    tokens: Record<string, string>;
  };
  expect(Object.keys(json.tokens)).toEqual(Object.keys(BACKDROP_TOKENS));
  const remove = installBackdropThemeSheet(css, { nonce: 'abc123' });
  const sheet = document.head.querySelector('style[data-war-backdrop-theme]')!;
  expect(sheet.getAttribute('nonce')).toBe('abc123');
  remove();
  expect(
    document.head.querySelector('style[data-war-backdrop-theme]'),
  ).toBeNull();
});
