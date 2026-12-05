import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarSkeleton } from './war-skeleton.js';
import { findFocusable } from './skeleton-loading.js';

async function mount(props: Partial<WarSkeleton> = {}, child?: Node) {
  const el = new WarSkeleton();
  Object.assign(el, props);
  if (child) el.append(child);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarSkeleton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`);
const tick = async (el: WarSkeleton, ms: number) => {
  await vi.advanceTimersByTimeAsync(ms);
  await el.updateComplete;
};
const css = () =>
  WarSkeleton.styles
    .map((style) => (style as unknown as { cssText: string }).cssText ?? '')
    .join('');
const button = (label = 'Go') => {
  const b = document.createElement('button');
  b.textContent = label;
  return b;
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  WarUITestMode.silentWarnings = false;
});

it('SKEL-A05-F01: marks the placeholder aria-hidden and keeps content exposed', async () => {
  const el = await mount({ loading: true, variant: 'card' }, button());
  expect(part(el, 'placeholder')!.getAttribute('aria-hidden')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content')!.hidden).toBe(false);
  expect(part(el, 'content')!.getAttribute('aria-hidden')).toBeNull();
  expect(part(el, 'placeholder')!.hidden).toBe(true);
});

it('SKEL-A05-F01: a loadingLabel stays readable outside the aria-hidden placeholder', async () => {
  const el = await mount({ loading: true, loadingLabel: 'Loading articles' });
  const label = part(el, 'label')!;
  expect(label.textContent).toBe('Loading articles');
  expect(label.closest('[aria-hidden]')).toBeNull();
});

it('SKEL-A05-F02: aria-busy follows loading for property and attribute changes', async () => {
  const el = await mount();
  expect(el.getAttribute('aria-busy')).toBe('false');
  el.loading = true;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
  el.setAttribute('loading', 'false');
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  el.setAttribute('loading', '');
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
});

it('SKEL-A05-F02: rapid toggling ends with the last state', async () => {
  const el = await mount({ loading: true });
  for (let i = 0; i < 5; i++) {
    el.loading = false;
    await el.updateComplete;
    el.loading = true;
    await el.updateComplete;
  }
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
});

it('SKEL-A05-F03: respects reduced motion by default and can opt out', async () => {
  const el = await mount();
  expect(el.respectReducedMotion).toBe(true);
  expect(el.getAttribute('respect-reduced-motion')).toBe('true');
  expect(css()).toMatch(
    /prefers-reduced-motion: reduce\)[\s\S]*not\(\[respect-reduced-motion='false'\]\)[\s\S]*animation: none/,
  );
  el.setAttribute('respect-reduced-motion', 'false');
  expect(el.respectReducedMotion).toBe(false);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
  }));
  expect(el.effectiveFadeDuration).toBe(150);
  el.respectReducedMotion = true;
  expect(el.effectiveFadeDuration).toBe(0);
});

it('SKEL-A05-F03: animation="none" removes the shimmer and works without matchMedia', async () => {
  vi.stubGlobal('matchMedia', undefined);
  const el = await mount({ loading: true, animation: 'none' });
  expect(el.getAttribute('animation')).toBe('none');
  expect(css()).toMatch(/:host\(\[animation='none'\]\)/);
  expect(el.effectiveFadeDuration).toBe(150);
});

it('SKEL-A05-F04: forced-colors uses system colors and keeps a visible border', () => {
  const sheet = css();
  const block = sheet.slice(sheet.indexOf('forced-colors: active'));
  expect(block).toContain('Canvas');
  expect(block).toContain('ButtonBorder');
  expect(block).toContain('CanvasText');
  expect(block).toMatch(/border:[^;]*solid ButtonBorder/);
});

it('SKEL-A05-F04: real content is revealed when loading finishes', async () => {
  const el = await mount({ loading: true, variant: 'list-item' }, button());
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content')!.hidden).toBe(false);
  expect(part(el, 'content')!.hasAttribute('inert')).toBe(false);
});

it('SKEL-A05-F05: stays silent by default and on initial mount', async () => {
  const el = await mount({ loading: true });
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'announcement')).toBeNull();
  const quiet = await mount({ announceComplete: true });
  expect(part(quiet, 'announcement')!.textContent.trim()).toBe('');
});

it('SKEL-A05-F05: announces politely when loading finishes, then clears', async () => {
  const el = await mount({ loading: true, announceComplete: true });
  const region = part(el, 'announcement')!;
  expect(region.getAttribute('aria-live')).toBe('polite');
  expect(region.getAttribute('role')).toBe('status');
  expect(region.textContent.trim()).toBe('');
  el.loading = false;
  await el.updateComplete;
  expect(region.textContent.trim()).toBe('Content loaded');
  await tick(el, 1000);
  expect(region.textContent.trim()).toBe('');
});

it('SKEL-A05-F05: uses completeLabel and clears the notice when loading restarts', async () => {
  const el = await mount({
    loading: true,
    announceComplete: true,
    completeLabel: 'Results ready',
  });
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'announcement')!.textContent.trim()).toBe('Results ready');
  el.loading = true;
  await el.updateComplete;
  expect(part(el, 'announcement')!.textContent.trim()).toBe('');
  expect(el.getAttribute('aria-busy')).toBe('true');
});

it('SKEL-A05-F05: announces once for rapid toggles that settle', async () => {
  const el = await mount({ loading: true, announceComplete: true });
  for (let i = 0; i < 3; i++) {
    el.loading = false;
    await el.updateComplete;
    el.loading = true;
    await el.updateComplete;
  }
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'announcement')!.textContent.trim()).toBe('Content loaded');
});

it('SKEL-A05-F06: placeholders expose no focusable element or tab stop', async () => {
  for (const variant of ['text', 'rect', 'circle', 'card', 'list-item']) {
    const el = await mount({ loading: true, variant, count: 3 });
    const placeholder = part(el, 'placeholder')!;
    expect(findFocusable([placeholder])).toHaveLength(0);
    expect(placeholder.querySelector('[tabindex]')).toBeNull();
    expect(placeholder.hasAttribute('inert')).toBe(true);
  }
});

it('SKEL-A05-F06: tab flow around a loading region and hidden child stay unaffected', async () => {
  const before = button('before');
  const after = button('after');
  const inner = button('inner');
  inner.disabled = true;
  const el = await mount({ loading: true }, inner);
  document.body.prepend(before);
  document.body.append(after);
  expect(part(el, 'content')!.hasAttribute('inert')).toBe(true);
  before.focus();
  expect(document.activeElement).toBe(before);
  after.focus();
  expect(document.activeElement).toBe(after);
});

it('SKEL-A05-F06: real controls become reachable once loading ends', async () => {
  const inner = button();
  const el = await mount({ loading: true }, inner);
  el.loading = false;
  await el.updateComplete;
  inner.focus();
  expect(document.activeElement).toBe(inner);
});

it('SKEL-A05-F07: focus outside the skeleton stays put when loading ends', async () => {
  const outside = button('outside');
  document.body.append(outside);
  const el = await mount({ loading: true, variant: 'card' }, button());
  outside.focus();
  el.loading = false;
  await el.updateComplete;
  await tick(el, 300);
  expect(document.activeElement).toBe(outside);
});

it('SKEL-A05-F07: focus inside kept-mounted content survives and stays focusable', async () => {
  for (const variant of ['text', 'card', 'list-item']) {
    const inner = button();
    const el = await mount({ loading: false, variant, keepMounted: true }, inner);
    inner.focus();
    expect(document.activeElement).toBe(inner);
    el.loading = true;
    await el.updateComplete;
    el.loading = false;
    await el.updateComplete;
    inner.focus();
    expect(document.activeElement).toBe(inner);
    el.remove();
  }
});

it('SKEL-A05-F08: loadingLabel is optional, empty-safe and clears when loaded', async () => {
  const el = await mount({ loading: true });
  expect(part(el, 'label')).toBeNull();
  el.loadingLabel = '   ';
  await el.updateComplete;
  expect(part(el, 'label')).toBeNull();
  el.loadingLabel = 'Loading recent activity';
  await el.updateComplete;
  expect(part(el, 'label')!.textContent).toBe('Loading recent activity');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'label')).toBeNull();
});

it('SKEL-A05-F08: the completion notice is localized through lang', async () => {
  vi.useRealTimers();
  const el = new WarSkeleton();
  el.setAttribute('lang', 'es');
  el.loading = true;
  el.announceComplete = true;
  document.body.append(el);
  await el.updateComplete;
  await new Promise((done) => setTimeout(done, 50));
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'announcement')!.textContent.trim()).toBe(
    'Contenido cargado',
  );
});

it('SKEL-A05-F09: placeholder fills use design tokens, no literal colours', () => {
  const sheet = css();
  expect(sheet).toContain('--war-color-border-subtle');
  expect(sheet).toContain('--war-skeleton-highlight');
  expect(sheet).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  expect(sheet).not.toMatch(/\brgba?\(/);
});

it('SKEL-A05-F10: animation duration is a token, never below the flash threshold', () => {
  const sheet = css();
  expect(sheet).toContain('--war-skeleton-animation-duration');
  expect(sheet).toContain('--war-skel-animation-duration');
  expect(sheet).toMatch(/--_dur:\s*max\(\s*0\.4s/);
  expect(sheet).not.toMatch(/animation:[^;]*\b1\.6s/);
  expect(sheet).toMatch(/animation: war-skeleton-wave var\(--_dur\)/);
  expect(sheet).toMatch(/animation: war-skeleton-pulse var\(--_dur\)/);
});

it('SKEL-A05-F10: twenty skeletons render and animation="none" is honoured', async () => {
  const els = [];
  for (let i = 0; i < 20; i++)
    els.push(await mount({ loading: true, animation: i % 2 ? 'pulse' : 'none' }));
  expect(els.every((el) => el.getAttribute('aria-busy') === 'true')).toBe(true);
  expect(els[0]!.getAttribute('animation')).toBe('none');
});

it('SKEL-A05-F11: no stale inert or aria-hidden on revealed content (all variants, repeated)', async () => {
  for (const variant of ['text', 'rect', 'circle', 'card', 'list-item']) {
    const inner = button();
    const el = await mount({ variant }, inner);
    for (let i = 0; i < 2; i++) {
      el.loading = true;
      await el.updateComplete;
      expect(part(el, 'content')!.hasAttribute('inert')).toBe(true);
      el.loading = false;
      await el.updateComplete;
      const content = part(el, 'content')!;
      expect(content.hasAttribute('inert')).toBe(false);
      expect(content.hidden).toBe(false);
      expect(content.closest('[aria-hidden]')).toBeNull();
      inner.focus();
      expect(document.activeElement).toBe(inner);
    }
    el.remove();
  }
});

it('SKEL-A05-F12: warns about focusable custom placeholders without throwing', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const trap = document.createElement('a');
  trap.slot = 'placeholder';
  trap.setAttribute('href', '#x');
  const el = new WarSkeleton();
  el.append(trap);
  el.loading = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.checkAccessibility()).toHaveLength(1);
  expect(warn).toHaveBeenCalled();
  expect(String(warn.mock.calls[0]![0])).toContain('[war-skeleton]');
  el.loading = false;
  await el.updateComplete;
  expect(el.checkAccessibility()).toEqual([]);
});

it('SKEL-A05-F12: stays quiet with silentWarnings and for clean skeletons', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const clean = await mount({ loading: true });
  expect(clean.checkAccessibility()).toEqual([]);
  WarUITestMode.silentWarnings = true;
  const trap = document.createElement('button');
  trap.slot = 'placeholder';
  const el = new WarSkeleton();
  el.append(trap);
  el.loading = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.checkAccessibility()).toHaveLength(1);
  expect(warn).not.toHaveBeenCalled();
});
