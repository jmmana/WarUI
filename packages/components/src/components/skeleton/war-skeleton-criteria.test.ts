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
const part = (el: WarSkeleton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${name}]`)!;
const items = (el: WarSkeleton) =>
  part(el, 'placeholder').querySelectorAll('[part=item]').length;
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

it('SKEL-A01-F01: renders placeholders when loading and reveals content when not', async () => {
  const el = await mount({ loading: true }, document.createElement('p'));
  expect(part(el, 'placeholder').hidden).toBe(false);
  expect(part(el, 'content').hidden).toBe(true);
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(true);
  expect(part(el, 'content').hidden).toBe(false);
});

it('SKEL-A01-F01: exposes isLoading() and setLoading(value) with accurate state', async () => {
  const el = await mount();
  expect(el.isLoading()).toBe(false);
  expect(el.setLoading(true)).toBe(true);
  expect(el.isLoading()).toBe(true);
  expect(el.setLoading(false)).toBe(false);
  expect(el.isLoading()).toBe(false);
});

it('SKEL-A01-F01: updates on property and attribute changes', async () => {
  const el = await mount();
  el.loading = true;
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(false);
  el.setAttribute('loading', 'false');
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(true);
  el.setAttribute('loading', '');
  await el.updateComplete;
  expect(part(el, 'placeholder').hidden).toBe(false);
});

it('SKEL-A01-F02: renders standalone placeholders with no children', async () => {
  const el = await mount({ loading: true, variant: 'card' });
  expect(el.childNodes).toHaveLength(0);
  expect(items(el)).toBe(1);
});

it('SKEL-A01-F02: shows placeholders while loading and reveals slotted children after', async () => {
  const child = document.createElement('p');
  const el = await mount({ loading: true }, child);
  expect(part(el, 'content').hidden).toBe(true);
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content').hidden).toBe(false);
  expect(items(el)).toBe(0);
});

it('SKEL-A01-F02: preserves child instances and their state', async () => {
  const input = document.createElement('input');
  const el = await mount({ loading: true }, input);
  input.value = 'typed';
  el.loading = false;
  await el.updateComplete;
  el.loading = true;
  await el.updateComplete;
  expect(el.firstChild).toBe(input);
  expect(input.value).toBe('typed');
});

it('SKEL-A01-F03: holds the skeleton for at least minDuration', async () => {
  const el = await mount({ loading: true, minDuration: 300 });
  el.loading = false;
  await tick(el, 299);
  expect(el.placeholderVisible).toBe(true);
  await tick(el, 1);
  expect(el.placeholderVisible).toBe(false);
});

it('SKEL-A01-F03: reveals immediately when minDuration is 0 or omitted', async () => {
  for (const props of [{ minDuration: 0 }, {}]) {
    const el = await mount({ loading: true, ...props });
    el.loading = false;
    await el.updateComplete;
    expect(el.placeholderVisible).toBe(false);
  }
});

it('SKEL-A01-F03: cleans pending timers on disconnect and re-trigger', async () => {
  const el = await mount({ loading: true, minDuration: 300, fadeDuration: 0 });
  el.loading = false;
  await el.updateComplete;
  expect(vi.getTimerCount()).toBe(1);
  el.loading = true;
  await el.updateComplete;
  expect(vi.getTimerCount()).toBe(0);
  el.loading = false;
  await el.updateComplete;
  el.remove();
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F04: delays placeholder rendering by delay milliseconds', async () => {
  const el = await mount({ loading: true, delay: 150 });
  expect(items(el)).toBe(0);
  await tick(el, 150);
  expect(items(el)).toBe(1);
});

it('SKEL-A01-F04: skips placeholders when loading ends before delay', async () => {
  const el = await mount({ loading: true, delay: 150 });
  await tick(el, 100);
  el.loading = false;
  await tick(el, 200);
  expect(items(el)).toBe(0);
  expect(part(el, 'content').hidden).toBe(false);
});

it('SKEL-A01-F04: cancels the delayed timer on disconnect', async () => {
  const el = await mount({ loading: true, delay: 150 });
  expect(vi.getTimerCount()).toBe(1);
  el.remove();
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F05: applies fadeDuration when switching to loaded content', async () => {
  const el = await mount({ loading: true, fadeDuration: 300 });
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content').classList.contains('reveal')).toBe(true);
  expect(part(el, 'content').style.getPropertyValue('--_fade')).toBe('300ms');
});

it('SKEL-A01-F05: collapses to 0ms with animated=false or reduced motion', async () => {
  const el = await mount({ loading: true, animated: false });
  expect(el.effectiveFadeDuration).toBe(0);
  el.animated = true;
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  expect(el.effectiveFadeDuration).toBe(0);
});

it('SKEL-A01-F05: completes without leaving a partially transparent state', async () => {
  const el = await mount({ loading: true, fadeDuration: 200 });
  el.loading = false;
  await tick(el, 200);
  expect(part(el, 'content').classList.contains('reveal')).toBe(false);
  expect(part(el, 'content').getAttribute('style') ?? '').not.toContain(
    'opacity',
  );
});

it('SKEL-A01-F06: reserves geometry matching width, height and lines', async () => {
  const el = await mount({
    loading: true,
    width: '10rem',
    height: '4rem',
    lines: 4,
  });
  const box = part(el, 'placeholder');
  expect(box.style.getPropertyValue('--_w')).toBe('10rem');
  expect(box.style.getPropertyValue('--_h')).toBe('4rem');
  expect(box.querySelectorAll('.line')).toHaveLength(4);
});

it('SKEL-A01-F06: keeps the configured height reserved for the revealed content', async () => {
  const el = await mount({ loading: true, height: '4rem' });
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'content').style.getPropertyValue('--_h')).toBe('4rem');
});

it('SKEL-A01-F06: works across text, rect, circle and card layouts', async () => {
  const el = await mount({ loading: true });
  for (const variant of ['text', 'rect', 'circle', 'card', 'list-item']) {
    el.variant = variant;
    await el.updateComplete;
    expect(items(el)).toBe(1);
  }
});

it('SKEL-A01-F07: emits war-loading-change with loading and previousLoading', async () => {
  const el = await mount();
  const seen: WarLoadingChangeDetail[] = [];
  el.addEventListener('war-loading-change', (e) =>
    seen.push((e as CustomEvent<WarLoadingChangeDetail>).detail),
  );
  el.loading = true;
  await el.updateComplete;
  expect(seen).toEqual([{ loading: true, previousLoading: false }]);
});

it('SKEL-A01-F07: does not emit when loading is set to its existing value', async () => {
  const el = await mount({ loading: true });
  const spy = vi.fn();
  el.addEventListener('war-loading-change', spy);
  el.loading = true;
  el.setLoading(true);
  await el.updateComplete;
  expect(spy).not.toHaveBeenCalled();
});

it('SKEL-A01-F07: emits for property, attribute and setLoading updates', async () => {
  const el = await mount();
  const spy = vi.fn();
  el.addEventListener('war-loading-change', spy);
  el.loading = true;
  await el.updateComplete;
  el.setAttribute('loading', 'false');
  await el.updateComplete;
  el.setLoading(true);
  await el.updateComplete;
  expect(spy).toHaveBeenCalledTimes(3);
});

it('SKEL-A01-F08: coordinates loading across grouped skeletons', async () => {
  const a = await mount({ group: 'c' });
  const b = await mount({ group: 'c' });
  a.setLoading(true);
  await a.updateComplete;
  await b.updateComplete;
  expect(b.isLoading()).toBe(true);
  expect(part(b, 'placeholder').style.getPropertyValue('--_phase')).toBe(
    part(a, 'placeholder').style.getPropertyValue('--_phase'),
  );
});

it('SKEL-A01-F08: leaves skeletons without a group independent', async () => {
  const a = await mount({ group: 'i' });
  const solo = await mount();
  const other = await mount({ group: 'j' });
  a.setLoading(true);
  await a.updateComplete;
  expect(solo.isLoading()).toBe(false);
  expect(other.isLoading()).toBe(false);
});

it('SKEL-A01-F08: cleans group membership on disconnect', async () => {
  const a = await mount({ group: 'm' });
  const b = await mount({ group: 'm' });
  b.remove();
  a.setLoading(true);
  await a.updateComplete;
  expect(b.isLoading()).toBe(false);
});

it('SKEL-A01-F09: transitions out of loading on resolve or error', async () => {
  const el = await mount({ loading: true });
  el.append(
    Object.assign(document.createElement('p'), { textContent: 'error' }),
  );
  el.setLoading(false);
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  expect(part(el, 'content').hidden).toBe(false);
});

it('SKEL-A01-F09: never throws when content changes', async () => {
  const el = await mount({ loading: true });
  expect(() => {
    el.replaceChildren(document.createElement('div'));
    el.replaceChildren();
    el.setLoading(false);
    el.setLoading(undefined as unknown as boolean);
  }).not.toThrow();
  await expect(el.updateComplete).resolves.toBe(true);
});

it('SKEL-A01-F09: allows re-entering loading on retry', async () => {
  const el = await mount({ loading: true });
  el.setLoading(false);
  await el.updateComplete;
  el.setLoading(true);
  await el.updateComplete;
  expect(items(el)).toBe(1);
  expect(el.getAttribute('aria-busy')).toBe('true');
});

it('SKEL-A01-F10: renders placeholders on the first update when loading', async () => {
  const el = await mount({ loading: true });
  expect(items(el)).toBe(1);
  expect(el.getAttribute('aria-busy')).toBe('true');
});

it('SKEL-A01-F10: applies variant, lines, width and height on first render', async () => {
  document.body.innerHTML =
    '<war-skeleton loading variant="card" lines="2" width="9rem" height="3rem"></war-skeleton>';
  const el = document.body.firstElementChild as WarSkeleton;
  await el.updateComplete;
  const box = part(el, 'placeholder');
  expect(box.querySelectorAll('.card .line')).toHaveLength(2);
  expect(box.style.getPropertyValue('--_w')).toBe('9rem');
  expect(box.style.getPropertyValue('--_h')).toBe('3rem');
});

it('SKEL-A01-F10: styles come from theme tokens, so light and dark both apply', () => {
  const css = WarSkeleton.styles.map(String).join('');
  expect(css).toContain('--war-color-border-subtle');
  expect(css).not.toMatch(/#[0-9a-f]{3,6}\b/i);
});

it('SKEL-A01-F11: repeats items count times', async () => {
  const el = await mount({ loading: true, count: 4 });
  expect(items(el)).toBe(4);
});

it('SKEL-A01-F11: normalizes invalid or non-positive counts', async () => {
  const el = await mount({ loading: true });
  for (const bad of [0, -2, Number.NaN, Number.POSITIVE_INFINITY]) {
    el.count = bad;
    await el.updateComplete;
    expect(items(el)).toBe(1);
  }
});

it('SKEL-A01-F11: updates immediately when count changes', async () => {
  const el = await mount({ loading: true, count: 2 });
  el.count = 6;
  await el.updateComplete;
  expect(items(el)).toBe(6);
  el.setAttribute('count', '3');
  await el.updateComplete;
  expect(items(el)).toBe(3);
});

it('SKEL-A01-F12: handles repeated true to false cycles', async () => {
  const el = await mount();
  for (let i = 0; i < 5; i++) {
    el.setLoading(true);
    await el.updateComplete;
    expect(items(el)).toBe(1);
    el.setLoading(false);
    await tick(el, 200);
    expect(items(el)).toBe(0);
  }
});

it('SKEL-A01-F12: cleans prior state without leftover nodes or timers', async () => {
  const el = await mount({ minDuration: 40, delay: 10 });
  for (let i = 0; i < 3; i++) {
    el.setLoading(true);
    await tick(el, 10);
    el.setLoading(false);
    await tick(el, 300);
  }
  expect(el.shadowRoot!.querySelectorAll('[part=item]')).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});

it('SKEL-A01-F12: keeps aria-busy and aria-hidden accurate in every cycle', async () => {
  const el = await mount();
  for (let i = 0; i < 3; i++) {
    el.setLoading(true);
    await el.updateComplete;
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(part(el, 'placeholder').getAttribute('aria-hidden')).toBe('true');
    el.setLoading(false);
    await tick(el, 200);
    expect(el.getAttribute('aria-busy')).toBe('false');
  }
});
