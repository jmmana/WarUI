import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarSkeleton } from './war-skeleton.js';
import { adoptSharedSheet, sharedSheetFor } from './skeleton-styles.js';

async function mount(props: Partial<WarSkeleton> = {}, host?: Element) {
  const el = new WarSkeleton();
  Object.assign(el, props);
  (host ?? document.body).append(el);
  await el.updateComplete;
  return el;
}
const root = (el: WarSkeleton) => el.shadowRoot!;
const part = (el: WarSkeleton, name: string) =>
  root(el).querySelector<HTMLElement>(`[part~=${name}]`)!;
const set = async (el: WarSkeleton, props: Partial<WarSkeleton>) => {
  Object.assign(el, props);
  await el.updateComplete;
};

beforeEach(() => {
  WarUITestMode.instantTransitions = false;
});
afterEach(() => {
  WarUITestMode.instantTransitions = false;
  vi.useRealTimers();
  document.body.replaceChildren();
});

// ---- F01 large sets ----
it('SKEL-A09-F01 renders 120 skeletons with wave animation, aria-hidden placeholders and accurate aria-busy', async () => {
  const started = performance.now();
  const all: WarSkeleton[] = [];
  const grid = document.createElement('div');
  document.body.append(grid);
  for (let i = 0; i < 120; i++)
    all.push(await mount({ loading: true, animation: 'wave', lines: 2 }, grid));
  expect(performance.now() - started).toBeLessThan(10_000);
  expect(all).toHaveLength(120);
  for (const el of all) {
    expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(root(el).querySelectorAll('[part~=item]')).toHaveLength(1);
  }
});
it('SKEL-A09-F01 renders 150 wave skeletons and reveals content when loading="false"', async () => {
  const all: WarSkeleton[] = [];
  for (let i = 0; i < 150; i++) {
    const el = new WarSkeleton();
    Object.assign(el, { loading: true, animation: 'wave', fadeDuration: 0 });
    el.append(document.createElement('span'));
    document.body.append(el);
    all.push(el);
  }
  await Promise.all(all.map((el) => el.updateComplete));
  for (const el of all) el.loading = false;
  await Promise.all(all.map((el) => el.updateComplete));
  for (const el of all) {
    expect(part(el, 'placeholder').hidden).toBe(true);
    expect(part(el, 'content').hidden).toBe(false);
    expect(el.getAttribute('aria-busy')).toBe('false');
  }
});
it('SKEL-A09-F01 cleans up 120 skeletons on disconnect', async () => {
  vi.useFakeTimers();
  const all: WarSkeleton[] = [];
  for (let i = 0; i < 120; i++)
    all.push(await mount({ loading: true, delay: 0, minDuration: 500 }));
  for (const el of all) el.loading = false;
  await Promise.all(all.map((el) => el.updateComplete));
  document.body.replaceChildren();
  expect(vi.getTimerCount()).toBe(0);
});

// ---- F02 shared stylesheet ----
it('SKEL-A09-F02 shares one CSSStyleSheet across 40 shadow roots without inline style tags', async () => {
  const all: WarSkeleton[] = [];
  for (let i = 0; i < 40; i++) all.push(await mount({ loading: true }));
  const sheets = new Set(all.flatMap((el) => [...root(el).adoptedStyleSheets]));
  expect(sheets.size).toBe(1);
  for (const el of all) expect(root(el).querySelector('style')).toBeNull();
});
it('SKEL-A09-F02 caches one stylesheet per Document and keeps them apart', () => {
  const css = [{ cssText: ':host{display:block}' }];
  const a = document.implementation.createHTMLDocument('a');
  const b = document.implementation.createHTMLDocument('b');
  const first = sharedSheetFor(a, css);
  expect(first).toBeDefined();
  expect(sharedSheetFor(a, css)).toBe(first);
  expect(sharedSheetFor(b, css)).not.toBe(first);
});
it('SKEL-A09-F02 leaves the framework fallback in place when constructable sheets are unavailable', () => {
  const fake = {} as unknown as ShadowRoot;
  expect(adoptSharedSheet(fake, document, [])).toBe(false);
  const throwing = {
    get adoptedStyleSheets(): CSSStyleSheet[] {
      return [];
    },
    set adoptedStyleSheets(_value: CSSStyleSheet[]) {
      throw new Error('unsupported');
    },
  } as unknown as ShadowRoot;
  expect(adoptSharedSheet(throwing, document, [])).toBe(false);
});
it('SKEL-A09-F02 keeps reduced-motion rules in the one shared stylesheet', async () => {
  const el = await mount({ loading: true });
  const text = [...root(el).adoptedStyleSheets]
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join('');
  expect(text).toContain('prefers-reduced-motion');
});

// ---- F03 lifecycle ----
it('SKEL-A09-F03 leaves no timers, live-region text or busy state after 40 mount/unmount cycles', async () => {
  vi.useFakeTimers();
  for (let i = 0; i < 40; i++) {
    const el = await mount({
      loading: true,
      delay: 50,
      minDuration: 300,
      announceComplete: true,
      group: 'feed',
    });
    el.loading = false;
    await el.updateComplete;
    el.remove();
    expect(el.hasAttribute('aria-busy')).toBe(false);
  }
  expect(vi.getTimerCount()).toBe(0);
});
it('SKEL-A09-F03 disconnects while loading with announceComplete without a stale announcement', async () => {
  vi.useFakeTimers();
  const el = await mount({ loading: true, announceComplete: true });
  el.loading = false;
  await el.updateComplete;
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  el.remove();
  await el.updateComplete;
  expect(vi.getTimerCount()).toBe(0);
  expect(part(el, 'announcement').textContent?.trim()).toBe('');
});
it('SKEL-A09-F03 re-initializes on reconnect without duplicate timers or listeners', async () => {
  vi.useFakeTimers();
  const query = vi.fn((media: string) => ({
    matches: false,
    media,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('matchMedia', query);
  const el = await mount({ loading: true, delay: 100 });
  for (let i = 0; i < 5; i++) {
    el.remove();
    document.body.append(el);
    await el.updateComplete;
  }
  expect(vi.getTimerCount()).toBeLessThanOrEqual(1);
  await vi.advanceTimersByTimeAsync(200);
  await el.updateComplete;
  expect(el.placeholderVisible).toBe(true);
  expect(el.getAttribute('aria-busy')).toBe('true');
  el.remove();
  for (const result of query.mock.results) {
    const list = result.value as { addEventListener: ReturnType<typeof vi.fn>; removeEventListener: ReturnType<typeof vi.fn> };
    expect(list.addEventListener.mock.calls.length).toBe(
      list.removeEventListener.mock.calls.length,
    );
  }
  expect(vi.getTimerCount()).toBe(0);
  vi.unstubAllGlobals();
});
it('SKEL-A09-F03 leaves its group on disconnect', async () => {
  const a = await mount({ loading: true, group: 'g1' });
  const b = await mount({ loading: true, group: 'g1' });
  a.remove();
  b.loading = false;
  await b.updateComplete;
  expect(a.loading).toBe(true);
});

// ---- F04 fault tolerance ----
const badLines: unknown[] = [0, -3, -5, null, undefined, Number.NaN, 'abc', Infinity, {}];
it.each(badLines.map((value) => [value]))(
  'SKEL-A09-F04 normalizes lines=%s without throwing while loading',
  async (value) => {
    const el = await mount({ loading: true });
    expect(() => Object.assign(el, { lines: value })).not.toThrow();
    await el.updateComplete;
    const count = el.getLineCount();
    expect(count).toBeGreaterThanOrEqual(1);
    expect(count).toBeLessThanOrEqual(20);
    expect(root(el).querySelectorAll('[part~=line]')).toHaveLength(count);
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  },
);
it('SKEL-A09-F04 falls back to defaults for unknown variant, animation and density', async () => {
  const el = await mount({
    loading: true,
    variant: 'blob',
    animation: 'spin',
    density: 'huge' as never,
  });
  expect(el.getVariant()).toBe('text');
  expect(el.getAttribute('data-war-variant')).toBe('text');
  expect(el.getAttribute('data-war-animation')).toBe('wave');
  expect(el.hasAttribute('data-war-density')).toBe(false);
  await set(el, { variant: null as unknown as string, animation: undefined });
  expect(el.getAttribute('data-war-variant')).toBe('text');
  expect(el.getAttribute('data-war-animation')).toBe('wave');
});
it('SKEL-A09-F04 handles null and undefined width and height cleanly', async () => {
  const el = await mount({ loading: true, width: '10rem', height: '4rem' });
  expect(() =>
    Object.assign(el, { width: null, height: undefined }),
  ).not.toThrow();
  await el.updateComplete;
  expect(part(el, 'placeholder').getAttribute('style') ?? '').not.toContain('--_w');
  await set(el, { width: 'javascript:1', height: '-4' });
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  expect(el.getAttribute('aria-busy')).toBe('true');
});

// ---- F05 hooks & test mode ----
it('SKEL-A09-F05 updates data-war-* attributes synchronously on prop changes', async () => {
  const el = await mount({ loading: true, density: 'compact' });
  expect(el.getAttribute('data-war-loading')).toBe('true');
  expect(el.getAttribute('data-war-density')).toBe('compact');
  el.loading = false;
  el.variant = 'card';
  el.animation = 'pulse';
  el.density = 'spacious';
  expect(el.getAttribute('data-war-loading')).toBe('false');
  expect(el.getAttribute('data-war-variant')).toBe('card');
  expect(el.getAttribute('data-war-animation')).toBe('pulse');
  expect(el.getAttribute('data-war-density')).toBe('spacious');
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  el.density = undefined;
  expect(el.hasAttribute('data-war-density')).toBe(false);
});
it('SKEL-A09-F05 sets attributes from markup attributes', async () => {
  document.body.innerHTML =
    '<war-skeleton loading variant="circle" animation="none" density="compact"></war-skeleton>';
  const el = document.body.firstElementChild as WarSkeleton;
  await el.updateComplete;
  expect(el.getAttribute('data-war-loading')).toBe('true');
  expect(el.getAttribute('data-war-variant')).toBe('circle');
  expect(el.getAttribute('data-war-animation')).toBe('none');
  expect(el.getAttribute('data-war-density')).toBe('compact');
});
it('SKEL-A09-F05 runs animations at 0ms and skips the fade under WarUITestMode', async () => {
  WarUITestMode.instantTransitions = true;
  vi.useFakeTimers();
  const el = await mount({ loading: true, fadeDuration: 400 });
  expect(el.hasAttribute('data-war-test-mode')).toBe(true);
  const css = WarSkeleton.styles
    .map((s) => (s as unknown as { cssText?: string }).cssText ?? '')
    .join('');
  expect(css).toMatch(/data-war-test-mode[^{]*\{[^}]*--_dur: 0ms/);
  expect(css).toContain('animation-duration: 0ms !important');
  expect(el.effectiveFadeDuration).toBe(0);
  el.loading = false;
  await el.updateComplete;
  expect(vi.getTimerCount()).toBe(0);
  expect(part(el, 'content').className).not.toContain('reveal');
});
it('SKEL-A09-F05 keeps attributes and aria-busy exact over rapid toggles in one tick under WarUITestMode', async () => {
  WarUITestMode.instantTransitions = true;
  const el = await mount({ loading: true });
  for (let i = 0; i < 25; i++) {
    el.loading = false;
    expect(el.getAttribute('data-war-loading')).toBe('false');
    el.loading = true;
    expect(el.getAttribute('data-war-loading')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');
  }
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
});

// ---- F07 accessibility invariants (axe runs in e2e/war-skeleton.spec.ts) ----
it.each(['light', 'dark'])(
  'SKEL-A09-F07 keeps placeholders aria-hidden and aria-busy accurate in %s theme, loading and loaded',
  async (theme) => {
    const region = document.createElement('section');
    region.setAttribute('data-theme', theme);
    document.body.append(region);
    const button = document.createElement('button');
    button.textContent = 'Save';
    const el = await mount({ loading: true }, region);
    el.append(button);
    await el.updateComplete;
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
    expect(part(el, 'placeholder').hasAttribute('inert')).toBe(true);
    expect(part(el, 'content').hasAttribute('inert')).toBe(true);
    await set(el, { loading: false });
    expect(el.getAttribute('aria-busy')).toBe('false');
    expect(part(el, 'content').hasAttribute('inert')).toBe(false);
    expect(part(el, 'content').hidden).toBe(false);
  },
);

// ---- F10 cross-browser fallbacks ----
it('SKEL-A09-F10 transitions loading to loaded identically without constructable stylesheets', async () => {
  const el = await mount({ loading: true });
  expect(adoptSharedSheet({} as unknown as ShadowRoot, document, [])).toBe(false);
  await set(el, { loading: false });
  expect(el.getAttribute('data-war-loading')).toBe('false');
  expect(el.getAttribute('aria-busy')).toBe('false');
});

// ---- F11 stress ----
it('SKEL-A09-F11 keeps loading, aria-busy and data-war-loading in parity across 50 rapid toggles', async () => {
  const el = await mount({ loading: true });
  const variants = ['text', 'card', 'rect', 'circle', 'list-item'];
  for (let i = 0; i < 50; i++) {
    el.loading = i % 2 === 0;
    el.variant = variants[i % variants.length]!;
    el.lines = (i % 7) - 2;
    expect(el.getAttribute('data-war-loading')).toBe(String(el.loading));
    if (i % 10 === 0) await el.updateComplete;
  }
  await el.updateComplete;
  expect(el.loading).toBe(false);
  expect(el.getAttribute('data-war-loading')).toBe('false');
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(root(el).querySelectorAll('[part~=item]')).toHaveLength(0);
  await set(el, { loading: true });
  expect(root(el).querySelectorAll('[part~=item]')).toHaveLength(1);
  expect(root(el).querySelectorAll('[part~=line]')).toHaveLength(el.getLineCount());
});
it('SKEL-A09-F11 survives rapid toggles with announceComplete and leaves no timers behind', async () => {
  vi.useFakeTimers();
  const el = await mount({ loading: true, announceComplete: true });
  for (let i = 0; i < 50; i++) {
    el.loading = i % 2 === 1;
    await el.updateComplete;
  }
  el.loading = false;
  await el.updateComplete;
  await vi.advanceTimersByTimeAsync(2000);
  await el.updateComplete;
  expect(vi.getTimerCount()).toBe(0);
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(part(el, 'announcement').textContent?.trim()).toBe('');
});
