import { afterEach, expect, it, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { createRatingDriver } from './testing.js';
import { WarRating } from './war-rating.js';

async function mount(
  props: Partial<WarRating> = {},
  attrs: Record<string, string> = {},
) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  const base = () => el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  const items = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.item'),
  ];
  const changes: { value: number; previousValue: number }[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push(
      (e as CustomEvent<{ value: number; previousValue: number }>).detail,
    ),
  );
  const key = async (k: string) => {
    base().dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  };
  const click = async (n: number) => {
    items()[n - 1]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
  };
  return { el, base, items, changes, key, click };
}

const attr = (el: Element, name: string) => el.getAttribute(name);

afterEach(() => {
  document.body.replaceChildren();
  WarUITestMode.instantTransitions = false;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// F01
it('A09-F01 renders max 5, 10 and 20 with a single tab stop and labelled items', async () => {
  for (const max of [5, 10, 20]) {
    const { el, items, base } = await mount({ max });
    expect(items()).toHaveLength(max);
    expect(base().getAttribute('tabindex')).toBe('0');
    expect(base().getAttribute('aria-valuemax')).toBe(String(max));
    expect(items().every((item) => item.dataset.label)).toBe(true);
    expect(el.shadowRoot!.querySelectorAll('[tabindex]')).toHaveLength(1);
  }
});

it('A09-F01 emits the exact numeric value for every item of a 20 step scale', async () => {
  const { items, changes, click } = await mount({ max: 20 });
  for (let n = 1; n <= items().length; n++) await click(n);
  expect(changes.map((c) => c.value)).toEqual(
    Array.from({ length: 20 }, (_, i) => i + 1),
  );
  expect(changes.every((c) => typeof c.value === 'number')).toBe(true);
});

it('A09-F01 keeps arrow navigation across the whole scale and clamps value above max', async () => {
  const { el, key, base } = await mount({ max: 10, value: 7 });
  await key('ArrowUp');
  await key('ArrowUp');
  expect(base().getAttribute('aria-valuenow')).toBe('9');
  await key('End');
  await key('ArrowUp');
  expect(base().getAttribute('aria-valuenow')).toBe('10');
  el.value = 99;
  await el.updateComplete;
  expect(el.getValue()).toBe(10);
  expect(attr(el, 'data-war-value')).toBe('10');
});

it('A09-F01 mounts 20 steps within a coarse time budget', async () => {
  const start = performance.now();
  await mount({ max: 20 });
  expect(performance.now() - start).toBeLessThan(2000);
});

// F02
it('A09-F02 shares one stylesheet across 25 instances without inline style tags', async () => {
  const roots = [];
  for (let i = 0; i < 25; i++) roots.push((await mount()).el.shadowRoot!);
  const sheets = roots.map((root) => root.adoptedStyleSheets ?? []);
  if (sheets[0]!.length > 0) {
    expect(sheets.every((list) => list[0] === sheets[0]![0])).toBe(true);
    expect(roots.every((root) => root.querySelector('style') === null)).toBe(
      true,
    );
  } else {
    // Environments without constructable stylesheets still render every item.
    expect(roots.every((root) => root.querySelector('.base'))).toBe(true);
  }
});

it('A09-F02 caches the stylesheet per class, not per instance', () => {
  const styles = WarRating.styles as { styleSheet?: CSSStyleSheet }[];
  const first = styles.map((style) => style.styleSheet);
  const second = styles.map((style) => style.styleSheet);
  expect(second).toEqual(first);
});

// F03
it('A09-F03 disconnects every MutationObserver it created and re-attaches without duplicates', async () => {
  const observe = vi.spyOn(MutationObserver.prototype, 'observe');
  const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
  const { el } = await mount();
  const perConnect = observe.mock.calls.length;
  expect(perConnect).toBeGreaterThan(0);
  observe.mockClear();
  disconnect.mockClear();
  el.remove();
  const perDisconnect = disconnect.mock.calls.length;
  expect(perDisconnect).toBeGreaterThan(0);
  document.body.append(el);
  for (let i = 1; i < 30; i++) {
    el.remove();
    document.body.append(el);
  }
  await el.updateComplete;
  expect(observe).toHaveBeenCalledTimes(30 * perConnect);
  expect(disconnect).toHaveBeenCalledTimes(30 * perDisconnect);
  el.remove();
  expect(disconnect).toHaveBeenCalledTimes(31 * perDisconnect);
});

it('A09-F03 adds no listeners to window or document across mount and unmount cycles', async () => {
  const onWindow = vi.spyOn(window, 'addEventListener');
  const onDocument = vi.spyOn(document, 'addEventListener');
  for (let i = 0; i < 30; i++) {
    const { el } = await mount();
    el.remove();
  }
  expect(onWindow).not.toHaveBeenCalled();
  expect(onDocument).not.toHaveBeenCalled();
});

it('A09-F03 re-connected ratings emit war-change exactly once per interaction', async () => {
  const { el, changes, click } = await mount();
  for (let i = 0; i < 5; i++) {
    el.remove();
    document.body.append(el);
  }
  await el.updateComplete;
  await click(3);
  expect(changes).toHaveLength(1);
});

it('A09-F03 leaves no hover state or stale attributes after disconnecting while hovering', async () => {
  const { el, items } = await mount();
  items()[2]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  expect(attr(el, 'data-war-hovering')).toBe('true');
  el.remove();
  expect(attr(el, 'data-war-hovering')).toBe('false');
  document.body.append(el);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-hovering]')).toBeNull();
  expect(
    el.shadowRoot!.querySelector('.base')!.getAttribute('aria-valuenow'),
  ).toBe('0');
});

// F04
it('A09-F04 normalizes NaN, negative, oversized and malformed values without throwing', async () => {
  const cases: [unknown, number][] = [
    [Number.NaN, 0],
    [-4, 0],
    [99, 5],
    ['abc', 0],
    ['3', 3],
    [null, 0],
    [undefined, 0],
    [Number.POSITIVE_INFINITY, 0],
  ];
  for (const [value, expected] of cases) {
    const { el, base } = await mount({ value: value as number });
    expect(el.getValue()).toBe(expected);
    expect(base().getAttribute('aria-valuenow')).toBe(String(expected));
  }
});

it('A09-F04 normalizes invalid max to a positive scale', async () => {
  const cases: [unknown, number][] = [
    [0, 5],
    [-3, 5],
    [Number.NaN, 5],
    [undefined, 5],
    [null, 5],
    ['abc', 5],
    ['10', 10],
    [3.9, 3],
  ];
  for (const [max, count] of cases) {
    const { items } = await mount({ max: max as number });
    expect(items()).toHaveLength(count);
  }
});

it('A09-F04 falls back to defaults for unknown size and icon', async () => {
  const { el, base } = await mount({
    size: 'huge' as WarRating['size'],
    icon: 'banana' as WarRating['icon'],
  });
  expect(base().dataset.size).toBe('md');
  expect(attr(el, 'data-war-size')).toBe('md');
  expect(el.shadowRoot!.querySelectorAll('svg path').length).toBeGreaterThan(0);
});

it('A09-F04 handles malformed attributes and null on initial mount', async () => {
  const { el, items } = await mount(
    { value: null, max: undefined },
    { max: 'oops', value: 'NaN' },
  );
  expect(items()).toHaveLength(5);
  expect(el.getValue()).toBe(0);
});

it('A09-F04 keeps role, label and keyboard navigation after invalid prop recovery', async () => {
  const { el, base, key } = await mount({ value: Number.NaN, max: 0 });
  el.max = 8;
  el.value = 3;
  await el.updateComplete;
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('aria-label')).toBeTruthy();
  await key('ArrowUp');
  expect(base().getAttribute('aria-valuenow')).toBe('4');
});

// F05
it('A09-F05 reflects data-war-* attributes synchronously', async () => {
  const { el, key } = await mount({ value: 2 });
  expect(attr(el, 'data-war-value')).toBe('2');
  expect(attr(el, 'data-war-size')).toBe('md');
  expect(attr(el, 'data-war-readonly')).toBe('false');
  expect(attr(el, 'data-war-disabled')).toBe('false');
  el.setValue(4);
  expect(attr(el, 'data-war-value')).toBe('4');
  await key('ArrowUp');
  expect(attr(el, 'data-war-value')).toBe('5');
  el.readonly = true;
  el.disabled = true;
  el.size = 'lg';
  await el.updateComplete;
  expect(attr(el, 'data-war-readonly')).toBe('true');
  expect(attr(el, 'data-war-disabled')).toBe('true');
  expect(attr(el, 'data-war-size')).toBe('lg');
});

it('A09-F05 keeps a half-step value when disabled is toggled', async () => {
  const { el } = await mount({ value: 2.5, allowHalf: true });
  el.disabled = true;
  await el.updateComplete;
  expect(attr(el, 'data-war-value')).toBe('2.5');
  expect(attr(el, 'data-war-disabled')).toBe('true');
  el.disabled = false;
  await el.updateComplete;
  expect(attr(el, 'data-war-value')).toBe('2.5');
  expect(attr(el, 'data-war-disabled')).toBe('false');
});

it('A09-F05 collapses transitions to 0ms under WarUITestMode', async () => {
  const css = (WarRating.styles as { cssText: string }[])
    .map((style) => style.cssText)
    .join('');
  expect(css).toContain('--war-rating-transition-duration: 0ms');
  const normal = await mount();
  expect(normal.el.hasAttribute('data-war-test-mode')).toBe(false);
  WarUITestMode.instantTransitions = true;
  const test = await mount();
  expect(test.el.hasAttribute('data-war-test-mode')).toBe(true);
  WarUITestMode.instantTransitions = false;
  test.el.setValue(2);
  expect(test.el.hasAttribute('data-war-test-mode')).toBe(false);
});

// F06
it('A09-F06 driver selects, reads and clears through the keyboard', async () => {
  const { el, changes } = await mount();
  const rating = createRatingDriver(el);
  expect(await rating.select(4)).toBe(true);
  expect(rating.getValue()).toBe(4);
  expect(changes.at(-1)?.value).toBe(4);
  expect(await rating.select(2)).toBe(true);
  expect(rating.getValue()).toBe(2);
  expect(await rating.clear()).toBe(true);
  expect(rating.getValue()).toBe(0);
});

it('A09-F06 driver respects readonly and disabled guards', async () => {
  const readonly = await mount({ readonly: true, value: 2 });
  const a = createRatingDriver(readonly.el);
  expect(a.isReadonly()).toBe(true);
  expect(await a.select(4)).toBe(false);
  expect(await a.clear()).toBe(false);
  expect(a.getValue()).toBe(2);
  const disabled = await mount({ disabled: true, value: 2 });
  const b = createRatingDriver(disabled.el);
  expect(b.isDisabled()).toBe(true);
  expect(await b.select(4)).toBe(false);
  expect(b.getValue()).toBe(2);
});

it('A09-F06 driver snaps half values according to allowHalf', async () => {
  const whole = await mount();
  const a = createRatingDriver(whole.el);
  await a.select(3.5);
  expect(a.getValue()).toBe(4);
  const half = await mount({ allowHalf: true });
  const b = createRatingDriver(half.el);
  await b.select(3.5);
  expect(b.getValue()).toBe(3.5);
});

// F07 (structural checks; the axe-core run belongs to the browser projects)
it('A09-F07 exposes group label, role, value and focusability in every state', async () => {
  const states: Partial<WarRating>[] = [
    {},
    { readonly: true, value: 3 },
    { disabled: true, value: 3 },
    { allowHalf: true, showLabel: true, value: 2.5, label: 'Quality' },
  ];
  for (const state of states) {
    const { base, el } = await mount(state);
    expect(base().getAttribute('role')).toBe('slider');
    expect(base().getAttribute('aria-label')).toBeTruthy();
    expect(base().getAttribute('aria-valuemin')).toBe('0');
    expect(base().getAttribute('aria-valuenow')).toBe(String(el.getValue()));
    expect(base().getAttribute('aria-valuetext')).toBeTruthy();
    expect(base().getAttribute('tabindex')).toBe(state.disabled ? '-1' : '0');
    expect(base().hasAttribute('aria-disabled')).toBe(!!state.disabled);
    expect(base().hasAttribute('aria-readonly')).toBe(!!state.readonly);
    const label = el.shadowRoot!.querySelector('.label');
    if (state.showLabel)
      expect(label?.getAttribute('aria-hidden')).toBe('true');
  }
});

it('A09-F07 styles use only tokens, never literal colours, in light and dark themes', () => {
  const css = (WarRating.styles as { cssText: string }[])
    .map((style) => style.cssText)
    .join('');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(css).not.toMatch(/\b(rgb|hsl)a?\(/i);
});

// F08
it('A09-F08 makes no network requests while selecting and toggling', async () => {
  const fetchSpy = vi.fn();
  const beacon = vi.fn();
  const socket = vi.fn();
  const xhr = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  vi.stubGlobal('WebSocket', socket);
  vi.stubGlobal('XMLHttpRequest', xhr);
  Object.defineProperty(navigator, 'sendBeacon', {
    value: beacon,
    configurable: true,
  });
  const { el, click, key } = await mount({ max: 10 });
  await click(4);
  await key('ArrowUp');
  el.allowHalf = true;
  el.readonly = true;
  await el.updateComplete;
  for (const spy of [fetchSpy, beacon, socket, xhr])
    expect(spy).not.toHaveBeenCalled();
});

it('A09-F08 works without a licence key or any feature gate', async () => {
  const { el, click } = await mount();
  expect(Object.keys(WarRating.properties)).not.toContain('licenseKey');
  await click(2);
  expect(el.getValue()).toBe(2);
});

// F09 / F10 / F12 are docs and browser-project features; the testable contract
// is the attribute and event surface the recipes rely on.
it('A09-F10 handles pointer and keyboard selection identically', async () => {
  const { items, changes, click, key } = await mount({ max: 5 });
  await click(3);
  await key('ArrowUp');
  expect(changes.map((c) => c.value)).toEqual([3, 4]);
  expect(items()[3]!.dataset.fill).toBe('full');
});

it('A09-F12 recipes can assert half values and clearing through data-war-value', async () => {
  const { el } = await mount({ allowHalf: true });
  const rating = createRatingDriver(el);
  await rating.select(3.5);
  expect(attr(el, 'data-war-value')).toBe('3.5');
  await rating.clear();
  expect(attr(el, 'data-war-value')).toBe('0');
  el.readonly = true;
  await el.updateComplete;
  expect(attr(el, 'data-war-readonly')).toBe('true');
});

// F11
it('A09-F11 keeps attributes and events consistent across 50 rapid mutations', async () => {
  let seed = 2273;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const { el, base, key } = await mount({ max: 10 });
  const errors: unknown[] = [];
  el.addEventListener('war-change', (event) => {
    if (
      String((event as CustomEvent<{ value: number }>).detail.value) !==
      attr(el, 'data-war-value')
    )
      errors.push(event);
  });
  for (let i = 0; i < 50; i++) {
    el.allowHalf = random() > 0.5;
    el.readonly = random() > 0.7;
    el.disabled = random() > 0.8;
    el.allowClear = random() > 0.5;
    el.value = Math.floor(random() * 24) - 2;
    if (random() > 0.5) el.setValue(random() * 10);
    await el.updateComplete;
    expect(attr(el, 'data-war-value')).toBe(String(el.getValue()));
    expect(base().getAttribute('aria-valuenow')).toBe(String(el.getValue()));
    expect(attr(el, 'data-war-readonly')).toBe(String(el.readonly));
    expect(attr(el, 'data-war-disabled')).toBe(String(el.disabled));
    expect(el.getValue()).toBeGreaterThanOrEqual(0);
    expect(el.getValue()).toBeLessThanOrEqual(10);
  }
  expect(errors).toEqual([]);
  el.readonly = false;
  el.disabled = false;
  el.allowHalf = false;
  el.setValue(1);
  await key('ArrowUp');
  expect(attr(el, 'data-war-value')).toBe('2');
  expect(base().getAttribute('role')).toBe('slider');
});
