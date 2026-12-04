import { afterEach, expect, it, vi } from 'vitest';
import { WarSkeleton } from './war-skeleton.js';
import {
  breakpointOf,
  parseResponsiveLines,
  resolveResponsiveLines,
  sanitizeBound,
  sanitizeGap,
} from './skeleton-loading.js';

async function mount(
  props: Partial<WarSkeleton> = {},
  attrs: Record<string, string> = {},
) {
  const el = new WarSkeleton();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarSkeleton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`)!;
const lineCount = (el: WarSkeleton) =>
  el.shadowRoot!.querySelectorAll('[part=line]').length;
const css = (el: WarSkeleton, name: string) =>
  part(el, 'placeholder').style.getPropertyValue(name);

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

class FakeObserver {
  static instances: FakeObserver[] = [];
  disconnected = false;
  constructor(readonly callback: (entries: unknown[]) => void) {
    FakeObserver.instances.push(this);
  }
  observe() {}
  disconnect() {
    this.disconnected = true;
  }
  fire(width: number) {
    this.callback([{ contentRect: { width } }]);
  }
}

// SKEL-A04-F01
it('SKEL-A04-F01: width="100%" fills the container and stays inside it across variants', async () => {
  for (const variant of ['text', 'rect', 'card', 'list-item']) {
    const el = await mount({ loading: true, variant, width: '100%', lines: 4 });
    expect(css(el, '--_w')).toBe('100%');
    const placeholder = part(el, 'placeholder');
    expect(placeholder.getAttribute('aria-hidden')).toBe('true');
    expect(el.getLineCount()).toBe(4);
    expect(css(el, '--_maxw')).toBe('');
    el.remove();
  }
  const styles = WarSkeleton.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('');
  expect(styles).toContain('max-inline-size: var(--_maxw, 100%)');
});

// SKEL-A04-F02
it('SKEL-A04-F02: a large fixed width is still capped to the container by CSS', async () => {
  const el = await mount({ loading: true, width: '900px', variant: 'card' });
  expect(css(el, '--_w')).toBe('900px');
  const styles = WarSkeleton.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('');
  expect(styles).toContain(':host(:not([inline])) .placeholder');
  expect(styles).toContain('min-inline-size: 0');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
});

// SKEL-A04-F03
it('SKEL-A04-F03: repeated cards keep aria-hidden and reveal content when loading ends', async () => {
  const content = document.createElement('p');
  const el = new WarSkeleton();
  el.append(content);
  Object.assign(el, { loading: true, variant: 'card', count: 6 });
  document.body.append(el);
  await el.updateComplete;
  expect(el.getPlaceholderCount()).toBe(6);
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(true);
  expect(part(el, 'content').hidden).toBe(false);
});

// SKEL-A04-F04
it('SKEL-A04-F04: aspect-ratio updates immediately and no fixed height collapses the block', async () => {
  const el = await mount({
    loading: true,
    variant: 'rect',
    aspectRatio: '16/9',
    width: '100%',
  });
  expect(css(el, '--_ar')).toBe('16/9');
  expect(
    el.shadowRoot!.querySelector('.rect')!.classList.contains('ratio'),
  ).toBe(true);
  el.aspectRatio = '4/3';
  await el.updateComplete;
  expect(css(el, '--_ar')).toBe('4/3');
  el.aspectRatio = 'none';
  await el.updateComplete;
  expect(css(el, '--_ar')).toBe('');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
});

// SKEL-A04-F05
it('SKEL-A04-F05: responsiveLines resolves breakpoints with fallback', () => {
  expect(breakpointOf(360)).toBe('base');
  expect(breakpointOf(500)).toBe('sm');
  expect(breakpointOf(900)).toBe('md');
  expect(breakpointOf(1100)).toBe('lg');
  expect(breakpointOf(1400)).toBe('xl');
  const map = { base: 2, md: 4 };
  expect(resolveResponsiveLines(map, 360, 3)).toBe(2);
  expect(resolveResponsiveLines(map, 500, 3)).toBe(2);
  expect(resolveResponsiveLines(map, 900, 3)).toBe(4);
  expect(resolveResponsiveLines(map, 1400, 3)).toBe(4);
  expect(resolveResponsiveLines({ md: 4 }, 360, 3)).toBe(3);
  expect(parseResponsiveLines('{"base":2,"md":"4","x":9}')).toEqual({
    base: 2,
    md: 4,
  });
  expect(parseResponsiveLines('nope')).toBeUndefined();
  expect(parseResponsiveLines({})).toBeUndefined();
});

it('SKEL-A04-F05: updates reactively as the container width changes, also while loading', async () => {
  FakeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
  const el = await mount({
    loading: true,
    responsiveLines: { base: 2, md: 4 },
  });
  const observer = FakeObserver.instances[0]!;
  observer.fire(360);
  await el.updateComplete;
  expect(lineCount(el)).toBe(2);
  observer.fire(900);
  await el.updateComplete;
  expect(lineCount(el)).toBe(4);
  for (const line of el.shadowRoot!.querySelectorAll('[part=line]'))
    expect(line.closest('[aria-hidden=true]')).not.toBeNull();
  expect(el.getAttribute('aria-busy')).toBe('true');
  el.remove();
  expect(observer.disconnected).toBe(true);
});

it('SKEL-A04-F05: reads responsive-lines from the attribute and falls back to lines', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const el = await mount(
    { loading: true, lines: 5 },
    { 'responsive-lines': '{"md":4}' },
  );
  Object.defineProperty(window, 'innerWidth', {
    value: 300,
    configurable: true,
  });
  el.requestUpdate();
  await el.updateComplete;
  expect(lineCount(el)).toBe(5);
  window.dispatchEvent(new Event('resize'));
  Object.defineProperty(window, 'innerWidth', {
    value: 1024,
    configurable: true,
  });
  el.requestUpdate();
  await el.updateComplete;
  expect(lineCount(el)).toBe(4);
});

// SKEL-A04-F06
it('SKEL-A04-F06: applies and clears max/min bounds', async () => {
  const el = await mount({
    loading: true,
    maxWidth: '640px',
    minWidth: '100px',
    maxHeight: '200px',
    minHeight: '40px',
  });
  expect(css(el, '--_maxw')).toBe('640px');
  expect(css(el, '--_minw')).toBe('100px');
  expect(css(el, '--_maxh')).toBe('200px');
  expect(css(el, '--_minh')).toBe('40px');
  for (const empty of [null, undefined, '']) {
    el.maxWidth = empty;
    el.minWidth = empty;
    el.maxHeight = empty;
    el.minHeight = empty;
    await el.updateComplete;
    for (const name of ['--_maxw', '--_minw', '--_maxh', '--_minh'])
      expect(css(el, name)).toBe('');
  }
  el.maxWidth = 'none';
  await el.updateComplete;
  expect(css(el, '--_maxw')).toBe('none');
  expect(sanitizeBound('url(x)')).toBeUndefined();
  expect(sanitizeBound('none')).toBeUndefined();
});

it('SKEL-A04-F06: bounds work on every variant and keep maxWidth below a fixed width', async () => {
  for (const variant of ['text', 'rect', 'circle', 'card', 'list-item']) {
    const el = await mount({
      loading: true,
      variant,
      width: '800px',
      maxWidth: '320px',
    });
    expect(css(el, '--_w')).toBe('800px');
    expect(css(el, '--_maxw')).toBe('320px');
    el.remove();
  }
});

// SKEL-A04-F07
it('SKEL-A04-F07: host can shrink in flex and grid tracks and transitions to content', async () => {
  const styles = WarSkeleton.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('');
  expect(styles).toMatch(/:host\s*{[^}]*min-inline-size: 0/);
  const el = await mount({ loading: true, lines: 3 });
  expect(el.shadowRoot!.querySelector('.item')).not.toBeNull();
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(true);
});

// SKEL-A04-F08
it('SKEL-A04-F08: odd circle sizes render exactly and print styles keep the shapes', async () => {
  const el = await mount({
    loading: true,
    variant: 'circle',
    width: '33px',
    height: '33px',
  });
  expect(css(el, '--_d')).toBe('min(33px, 33px)');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  const styles = WarSkeleton.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('');
  expect(styles).toContain('@media print');
  expect(styles).toContain('print-color-adjust: exact');
});

// SKEL-A04-F09
it('SKEL-A04-F09: never throws without ResizeObserver and keeps aria attributes', async () => {
  vi.stubGlobal('ResizeObserver', undefined);
  const el = await mount({
    loading: true,
    responsiveLines: { base: 2, md: 4 },
  });
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(() => el.remove()).not.toThrow();
});

it('SKEL-A04-F09: falls back when the ResizeObserver constructor throws and works when present', async () => {
  class Broken {
    constructor() {
      throw new Error('unsupported');
    }
  }
  vi.stubGlobal('ResizeObserver', Broken);
  const el = await mount({ loading: true, responsiveLines: { base: 2 } });
  expect(lineCount(el)).toBe(2);
  el.remove();
  FakeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeObserver);
  const ok = await mount({ loading: true, responsiveLines: { base: 2 } });
  expect(FakeObserver.instances).toHaveLength(1);
  expect(lineCount(ok)).toBe(2);
});

// SKEL-A04-F10
it('SKEL-A04-F10: gap presets, custom lengths and none apply and update immediately', async () => {
  const el = await mount({ loading: true, count: 4, gap: 'lg' });
  expect(css(el, '--_ig')).toContain('--war-space-lg');
  el.gap = '12px';
  await el.updateComplete;
  expect(css(el, '--_ig')).toBe('12px');
  el.gap = 'xl';
  await el.updateComplete;
  expect(css(el, '--_ig')).toContain('--war-space-xl');
  el.gap = 'none';
  await el.updateComplete;
  expect(css(el, '--_ig')).toBe('0px');
  el.gap = 0;
  await el.updateComplete;
  expect(css(el, '--_ig')).toBe('0px');
  el.gap = undefined;
  await el.updateComplete;
  expect(css(el, '--_ig')).toBe('');
  expect(el.getPlaceholderCount()).toBe(4);
  expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
  expect(sanitizeGap('sm')).toContain('--war-space-sm');
  expect(sanitizeGap('bad value')).toBeUndefined();
});

// SKEL-A04-F11
it('SKEL-A04-F11: rows in a scroll container reveal content without leaving the placeholder in the way', async () => {
  const feed = document.createElement('div');
  feed.style.overflow = 'auto';
  document.body.append(feed);
  const rows = Array.from({ length: 8 }, () => {
    const row = new WarSkeleton();
    row.loading = true;
    row.variant = 'list-item';
    feed.append(row);
    return row;
  });
  await Promise.all(rows.map((row) => row.updateComplete));
  for (const row of rows) expect(row.getAttribute('aria-busy')).toBe('true');
  feed.scrollTop = 40;
  for (const row of rows) row.loading = false;
  await Promise.all(rows.map((row) => row.updateComplete));
  for (const row of rows) {
    expect(part(row, 'placeholder').hidden).toBe(true);
    expect(part(row, 'content').hidden).toBe(false);
  }
  const styles = WarSkeleton.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('');
  expect(styles).toContain('overflow-anchor: none');
});

// SKEL-A04-F12
it('SKEL-A04-F12: placeholders and their dimensions exist on the first render', async () => {
  for (const variant of ['text', 'rect', 'circle', 'card']) {
    const el = new WarSkeleton();
    Object.assign(el, { loading: true, variant, height: '180px' });
    document.body.append(el);
    await el.updateComplete;
    expect(el.placeholderVisible).toBe(true);
    expect(el.shadowRoot!.querySelectorAll('[part=item]').length).toBe(1);
    expect(css(el, '--_h')).toBe('180px');
    expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
    expect(el.getAttribute('aria-busy')).toBe('true');
  }
});

it('SKEL-A04-F12: twelve instances mount in one frame, all with placeholders', async () => {
  const all = Array.from({ length: 12 }, () => {
    const el = new WarSkeleton();
    el.loading = true;
    el.variant = 'card';
    el.height = '180px';
    document.body.append(el);
    return el;
  });
  await Promise.all(all.map((el) => el.updateComplete));
  for (const el of all) expect(el.getPlaceholderCount()).toBe(1);
});
