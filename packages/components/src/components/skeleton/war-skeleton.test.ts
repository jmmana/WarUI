import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { WarSkeleton, type WarLoadingChangeDetail } from './war-skeleton.js';

async function mount(props: Partial<WarSkeleton> = {}, child?: Node) {
  const el = new WarSkeleton();
  Object.assign(el, props);
  if (child) el.append(child);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const root = (el: WarSkeleton) => el.shadowRoot!;
const placeholder = (el: WarSkeleton) =>
  root(el).querySelector<HTMLElement>('[part~=placeholder]')!;
const content = (el: WarSkeleton) =>
  root(el).querySelector<HTMLElement>('[part=content]')!;
const tick = async (el: WarSkeleton, ms: number) => {
  await vi.advanceTimersByTimeAsync(ms);
  await el.updateComplete;
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('SKEL-A01-F01 shows placeholders while loading and reveals content when done', async () => {
  const child = document.createElement('p');
  const el = await mount({ loading: true }, child);
  expect(placeholder(el).hidden).toBe(false);
  expect(content(el).hidden).toBe(true);
  expect(el.getAttribute('aria-busy')).toBe('true');
  el.loading = false;
  await el.updateComplete;
  expect(placeholder(el).hidden).toBe(true);
  expect(content(el).hidden).toBe(false);
  expect(el.getAttribute('aria-busy')).toBe('false');
});

it('SKEL-A01-F01 exposes isLoading and setLoading and follows the attribute', async () => {
  const el = await mount();
  expect(el.isLoading()).toBe(false);
  expect(el.setLoading(true)).toBe(true);
  await el.updateComplete;
  expect(el.isLoading()).toBe(true);
  expect(el.hasAttribute('loading')).toBe(true);
  el.setAttribute('loading', 'false');
  await el.updateComplete;
  expect(el.isLoading()).toBe(false);
  el.setAttribute('loading', 'true');
  await el.updateComplete;
  expect(el.isLoading()).toBe(true);
});

it('SKEL-A01-F01 mounts loading without children and survives rapid toggling', async () => {
  const el = await mount({ loading: true });
  expect(placeholder(el).querySelectorAll('.line')).toHaveLength(3);
  for (let i = 0; i < 5; i++) {
    el.setLoading(i % 2 === 0);
    await el.updateComplete;
  }
  expect(el.isLoading()).toBe(true);
  expect(placeholder(el).hidden).toBe(false);
});

it('SKEL-A01-F01 marks placeholders aria-hidden', async () => {
  const el = await mount({ loading: true });
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
});

it('SKEL-A01-F02 renders standalone placeholders and keeps wrapped children mounted', async () => {
  const a = document.createElement('span');
  const b = document.createElement('span');
  const text = document.createTextNode('text');
  const el = await mount({ loading: true });
  expect(placeholder(el).hidden).toBe(false);
  el.append(a, text, b);
  await el.updateComplete;
  a.dataset.state = 'kept';
  el.loading = false;
  await el.updateComplete;
  expect(content(el).hidden).toBe(false);
  expect([...el.childNodes]).toEqual([a, text, b]);
  expect(a.dataset.state).toBe('kept');
  expect(a.isConnected).toBe(true);
});

it('SKEL-A01-F02 keeps slotted content accessible once revealed', async () => {
  const el = await mount({ loading: true }, document.createElement('p'));
  expect(content(el).hidden).toBe(true);
  el.loading = false;
  await el.updateComplete;
  expect(content(el).hasAttribute('hidden')).toBe(false);
  expect(content(el).querySelector('slot')).not.toBeNull();
});

it('SKEL-A01-F03 holds the skeleton for min-duration', async () => {
  const el = await mount({ loading: true, minDuration: 250 });
  await tick(el, 15);
  el.loading = false;
  await el.updateComplete;
  expect(el.placeholderVisible).toBe(true);
  expect(el.getAttribute('aria-busy')).toBe('true');
  await tick(el, 234);
  expect(el.placeholderVisible).toBe(true);
  await tick(el, 1);
  expect(el.placeholderVisible).toBe(false);
  expect(el.getAttribute('aria-busy')).toBe('false');
});

it('SKEL-A01-F03 reveals at once without min-duration', async () => {
  const el = await mount({ loading: true });
  el.loading = false;
  await el.updateComplete;
  expect(el.placeholderVisible).toBe(false);
});

it('SKEL-A01-F03 re-trigger restarts the hold and disconnect clears timers', async () => {
  const el = await mount({ loading: true, minDuration: 200 });
  el.loading = false;
  await tick(el, 100);
  el.loading = true;
  await tick(el, 10);
  el.loading = false;
  await tick(el, 150);
  expect(el.placeholderVisible).toBe(true);
  expect(vi.getTimerCount()).toBe(1);
  el.remove();
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F04 delays the placeholders and skips them on fast loads', async () => {
  const el = await mount({ loading: true, delay: 150 });
  expect(el.placeholderVisible).toBe(false);
  expect(el.getAttribute('aria-busy')).toBe('true');
  await tick(el, 149);
  expect(el.placeholderVisible).toBe(false);
  await tick(el, 1);
  expect(el.placeholderVisible).toBe(true);
  el.loading = false;
  await el.updateComplete;
  const fast = await mount({ loading: true, delay: 150 });
  await tick(fast, 60);
  fast.loading = false;
  await tick(fast, 500);
  expect(fast.placeholderVisible).toBe(false);
  expect(fast.getAttribute('aria-busy')).toBe('false');
});

it('SKEL-A01-F04 combines with min-duration and cancels on disconnect', async () => {
  const el = await mount({ loading: true, delay: 100, minDuration: 200 });
  await tick(el, 100);
  expect(el.placeholderVisible).toBe(true);
  el.loading = false;
  await tick(el, 199);
  expect(el.placeholderVisible).toBe(true);
  await tick(el, 1);
  expect(el.placeholderVisible).toBe(false);
  el.remove();
  const other = await mount({ loading: true, delay: 100 });
  other.remove();
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F05 fades content in over fade-duration and finishes opaque', async () => {
  const el = await mount({ loading: true, fadeDuration: 300 });
  el.loading = false;
  await el.updateComplete;
  expect(content(el).classList.contains('reveal')).toBe(true);
  expect(content(el).style.getPropertyValue('--_fade')).toBe('300ms');
  await tick(el, 300);
  expect(content(el).classList.contains('reveal')).toBe(false);
});

it('SKEL-A01-F05 collapses to 0ms for animated=false and reduced motion', async () => {
  const el = await mount({ loading: true });
  expect(el.effectiveFadeDuration).toBe(150);
  el.animated = false;
  expect(el.effectiveFadeDuration).toBe(0);
  el.animated = true;
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
  }));
  expect(el.effectiveFadeDuration).toBe(0);
  el.loading = false;
  await el.updateComplete;
  expect(content(el).classList.contains('reveal')).toBe(false);
  const attr = document.createElement('war-skeleton');
  attr.setAttribute('animated', 'false');
  expect(attr.animated).toBe(false);
});

it('SKEL-A01-F05 toggling back to loading mid-fade clears the fade', async () => {
  const el = await mount({ loading: true });
  el.loading = false;
  await el.updateComplete;
  el.loading = true;
  await el.updateComplete;
  expect(content(el).classList.contains('reveal')).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F05 respects reduced motion in the stylesheet', () => {
  const css = WarSkeleton.styles.map(String).join('');
  expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*animation: none/);
});

it('SKEL-A01-F06 reserves the configured geometry and min height', async () => {
  const el = await mount({
    loading: true,
    variant: 'rect',
    width: '12rem',
    height: '80',
    lines: 2,
  });
  el.setAttribute('height', '80');
  await el.updateComplete;
  expect(placeholder(el).style.getPropertyValue('--_w')).toBe('12rem');
  expect(placeholder(el).style.getPropertyValue('--_h')).toBe('80px');
  expect(content(el).style.getPropertyValue('--_h')).toBe('80px');
});

it('SKEL-A01-F06 renders text, rect, circle, card and list-item layouts and drops unsafe sizes', async () => {
  const el = await mount({ loading: true, lines: 2, width: 'url(x)' });
  const count = (selector: string) =>
    placeholder(el).querySelectorAll(selector).length;
  expect(count('.line')).toBe(2);
  expect(placeholder(el).style.getPropertyValue('--_w')).toBe('');
  for (const [variant, selector, lines] of [
    ['rect', '.rect', 0],
    ['circle', '.circle', 0],
    ['card', '.card .media', 2],
    ['list-item', '.list-item .media', 2],
  ] as const) {
    el.variant = variant;
    await el.updateComplete;
    expect(count(selector)).toBe(1);
    expect(count('.line')).toBe(lines);
  }
  el.variant = 'bogus';
  await el.updateComplete;
  expect(count('.line')).toBe(2);
});

it('SKEL-A01-F07 emits war-loading-change once per real change', async () => {
  const el = await mount();
  const seen: WarLoadingChangeDetail[] = [];
  el.addEventListener('war-loading-change', (e) =>
    seen.push((e as CustomEvent<WarLoadingChangeDetail>).detail),
  );
  el.setLoading(true);
  el.setLoading(true);
  await el.updateComplete;
  expect(seen).toEqual([{ loading: true, previousLoading: false }]);
  el.removeAttribute('loading');
  await el.updateComplete;
  el.loading = true;
  await el.updateComplete;
  expect(seen).toEqual([
    { loading: true, previousLoading: false },
    { loading: false, previousLoading: true },
    { loading: true, previousLoading: false },
  ]);
  el.loading = true;
  await el.updateComplete;
  expect(seen).toHaveLength(3);
});

it('SKEL-A01-F07 does not emit on first render and bubbles composed', async () => {
  const spy = vi.fn();
  document.body.addEventListener('war-loading-change', spy);
  const el = await mount({ loading: true });
  expect(spy).not.toHaveBeenCalled();
  el.setLoading(false);
  await el.updateComplete;
  expect(spy).toHaveBeenCalledTimes(1);
  expect((spy.mock.calls[0]![0] as CustomEvent).composed).toBe(true);
  document.body.removeEventListener('war-loading-change', spy);
});

it('SKEL-A01-F08 coordinates loading across a group and leaves others alone', async () => {
  const a = await mount({ group: 'g' });
  const b = await mount({ group: 'g' });
  const solo = await mount();
  const seen = vi.fn();
  b.addEventListener('war-loading-change', seen);
  a.setLoading(true);
  await a.updateComplete;
  await b.updateComplete;
  expect(b.isLoading()).toBe(true);
  expect(b.getAttribute('aria-busy')).toBe('true');
  expect(placeholder(b).getAttribute('aria-hidden')).toBe('true');
  expect(solo.isLoading()).toBe(false);
  expect(seen).toHaveBeenCalledTimes(1);
  b.setLoading(false);
  await b.updateComplete;
  await a.updateComplete;
  expect(a.isLoading()).toBe(false);
});

it('SKEL-A01-F08 gives grouped skeletons the same shimmer phase and cleans membership', async () => {
  const a = await mount({ group: 'p', loading: true });
  const b = await mount({ group: 'p', loading: true });
  expect(placeholder(a).style.getPropertyValue('--_phase')).toMatch(/^-\d+ms$/);
  expect(placeholder(b).style.getPropertyValue('--_phase')).toBe(
    placeholder(a).style.getPropertyValue('--_phase'),
  );
  const plain = await mount({ loading: true });
  expect(placeholder(plain).style.getPropertyValue('--_phase')).toBe('');
  b.remove();
  a.setLoading(false);
  await a.updateComplete;
  expect(b.isLoading()).toBe(true);
});

it('SKEL-A01-F09 leaves loading on success or error and re-enters on retry', async () => {
  const el = await mount({ loading: true });
  const error = document.createElement('p');
  error.textContent = 'failed';
  expect(() => {
    el.replaceChildren(error);
    el.setLoading(false);
  }).not.toThrow();
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(content(el).hidden).toBe(false);
  el.setLoading(true);
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(placeholder(el).hidden).toBe(false);
  expect(el.setLoading('x' as unknown as boolean)).toBe(false);
});

it('SKEL-A01-F10 renders configured placeholders on first update with attributes from markup', async () => {
  document.body.innerHTML =
    '<war-skeleton loading variant="card" lines="3" width="10rem" height="5rem"></war-skeleton>';
  const el = document.body.firstElementChild as WarSkeleton;
  await el.updateComplete;
  expect(placeholder(el).hidden).toBe(false);
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
  expect(placeholder(el).querySelectorAll('.line')).toHaveLength(3);
  expect(placeholder(el).querySelectorAll('.card .media')).toHaveLength(1);
  expect(placeholder(el).style.getPropertyValue('--_w')).toBe('10rem');
  expect(placeholder(el).style.getPropertyValue('--_h')).toBe('5rem');
});

it('SKEL-A01-F10 uses theme tokens so light and dark themes both apply', () => {
  const css = WarSkeleton.styles.map(String).join('');
  expect(css).toContain('var(--war-color-border-subtle)');
  expect(css).not.toMatch(/#[0-9a-f]{3,6}\b/i);
});

it('SKEL-A01-F11 repeats items count times and normalizes invalid counts', async () => {
  const el = await mount({ loading: true, count: 5, variant: 'list-item' });
  const items = () => placeholder(el).querySelectorAll('[part=item]');
  expect(items()).toHaveLength(5);
  el.count = 1;
  await el.updateComplete;
  expect(items()).toHaveLength(1);
  for (const bad of [0, -3, Number.NaN, 2.9]) {
    el.count = bad;
    await el.updateComplete;
  }
  expect(items()).toHaveLength(2);
  el.count = 999;
  await el.updateComplete;
  expect(items()).toHaveLength(50);
  el.count = Number.NaN;
  await el.updateComplete;
  expect(items()).toHaveLength(1);
  expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
});

it('SKEL-A01-F12 survives repeated cycles with no leftovers or stale timers', async () => {
  const child = document.createElement('p');
  const el = await mount(
    { minDuration: 50, delay: 20, fadeDuration: 40 },
    child,
  );
  for (let i = 0; i < 5; i++) {
    el.setLoading(true);
    await tick(el, 20);
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(placeholder(el).getAttribute('aria-hidden')).toBe('true');
    expect(placeholder(el).querySelectorAll('[part=item]')).toHaveLength(1);
    el.setLoading(false);
    await tick(el, 50);
    expect(el.getAttribute('aria-busy')).toBe('false');
    expect(placeholder(el).querySelectorAll('[part=item]')).toHaveLength(0);
    expect(content(el).hidden).toBe(false);
    await tick(el, 40);
  }
  expect(vi.getTimerCount()).toBe(0);
  expect(child.isConnected).toBe(true);
});

it('SKEL-A01-F12 handles a new refresh while the previous reveal is settling', async () => {
  const el = await mount({ loading: true, fadeDuration: 100 });
  el.setLoading(false);
  await tick(el, 30);
  el.setLoading(true);
  await el.updateComplete;
  expect(el.placeholderVisible).toBe(true);
  expect(content(el).classList.contains('reveal')).toBe(false);
  el.setLoading(false);
  await tick(el, 100);
  expect(content(el).classList.contains('reveal')).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
});
