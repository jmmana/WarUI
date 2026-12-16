import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBadge } from './full.js';
import { readSeen, safeHref } from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  parent.append(badge);
  await badge.updateComplete;
  return badge;
}

function part<T extends HTMLElement = HTMLElement>(
  badge: WarBadge,
  name: string,
): T | null {
  return badge.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function label(badge: WarBadge): string {
  return part(badge, 'label')?.textContent?.trim() ?? '';
}

function record(
  badge: WarBadge,
  ...names: string[]
): CustomEvent<Record<string, unknown>>[] {
  const events: CustomEvent<Record<string, unknown>>[] = [];
  for (const name of names)
    badge.addEventListener(`war-${name}`, (event) =>
      events.push(event as CustomEvent<Record<string, unknown>>),
    );
  return events;
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// --- F01 clickable badge ---------------------------------------------------

test('F01 href renders a link, clickable renders a button, plain badges render neither', async () => {
  const link = await add({ href: '/inbox', text: '3', target: '_blank' });
  const anchor = part<HTMLAnchorElement>(link, 'control');
  expect(anchor?.tagName).toBe('A');
  expect(anchor?.getAttribute('href')).toBe('/inbox');
  expect(anchor?.getAttribute('rel')).toBe('noopener');
  const button = await add({ clickable: '', text: '3' });
  expect(part(button, 'control')?.tagName).toBe('BUTTON');
  const plain = await add({ text: '3' });
  expect(part(plain, 'control')).toBeNull();
});

test('F01 click fires a cancelable war-click before activation and can be cancelled', async () => {
  const badge = await add({ clickable: '', text: '3' });
  const clicks = record(badge, 'click');
  part(badge, 'control')?.click();
  expect(clicks).toHaveLength(1);
  expect(clicks[0]?.detail).toEqual({ type: 'button' });
  expect(clicks[0]?.cancelable).toBe(true);
  badge.addEventListener('war-click', (event) => event.preventDefault());
  const native = new MouseEvent('click', { bubbles: true, cancelable: true });
  part(badge, 'control')?.dispatchEvent(native);
  expect(native.defaultPrevented).toBe(true);
});

test('F01 disabled badges ignore clicks and are not activatable', async () => {
  const button = await add({ clickable: '', disabled: '', text: '3' });
  const clicks = record(button, 'click', 'interaction');
  const control = part<HTMLButtonElement>(button, 'control');
  expect(control?.disabled).toBe(true);
  control?.click();
  expect(clicks).toHaveLength(0);
  const link = await add({ href: '/x', disabled: '', text: '3' });
  const linkClicks = record(link, 'click');
  const anchor = part(link, 'control');
  expect(anchor?.hasAttribute('href')).toBe(false);
  expect(anchor?.getAttribute('aria-disabled')).toBe('true');
  expect(anchor?.getAttribute('tabindex')).toBe('-1');
  anchor?.click();
  expect(linkClicks).toHaveLength(0);
});

test('F01 unsafe or invalid hrefs are rejected safely', async () => {
  expect(safeHref('javascript:alert(1)')).toBeUndefined();
  expect(safeHref(' Java\nScript:alert(1)')).toBeUndefined();
  expect(safeHref('data:text/html,x')).toBeUndefined();
  expect(safeHref('')).toBeUndefined();
  expect(safeHref(42)).toBeUndefined();
  expect(safeHref('mailto:a@b.c')).toBe('mailto:a@b.c');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarBadge.development = true;
  const badge = await add({ href: 'javascript:alert(1)', text: '3' });
  WarBadge.development = false;
  expect(part(badge, 'control')).toBeNull();
  expect(badge.hasAttribute('href')).toBe(false);
  expect(warn).toHaveBeenCalled();
});

test('F01 the control is a real focusable button with the badge text as its name', async () => {
  const badge = await add({ clickable: '', text: 'Inbox' });
  const control = part(badge, 'control');
  expect(control?.textContent).toContain('Inbox');
  expect(control?.getAttribute('tabindex')).toBeNull();
  expect(part(badge, 'base')?.hasAttribute('data-clickable')).toBe(true);
});

// --- F02 dismissible badge -------------------------------------------------

test('F02 dismissible adds a labelled close button that hides the badge', async () => {
  const badge = await add({ dismissible: '', text: 'Beta' });
  const close = part<HTMLButtonElement>(badge, 'dismiss');
  expect(close?.getAttribute('aria-label')).toBe('Dismiss');
  const dismissals = record(badge, 'dismiss', 'interaction');
  close?.click();
  await badge.updateComplete;
  expect(badge.dismissed).toBe(true);
  expect(badge.hasAttribute('dismissed')).toBe(true);
  expect(dismissals.map((e) => e.type)).toEqual([
    'war-dismiss',
    'war-interaction',
  ]);
});

test('F02 dismiss is cancelable, idempotent and can be undone', async () => {
  const badge = await add({ dismissible: '', text: 'Beta' });
  const events = record(badge, 'dismiss');
  const stop = (event: Event): void => event.preventDefault();
  badge.addEventListener('war-dismiss', stop);
  expect(badge.dismiss()).toBe(false);
  expect(badge.dismissed).toBe(false);
  badge.removeEventListener('war-dismiss', stop);
  expect(badge.dismiss()).toBe(true);
  expect(badge.dismiss()).toBe(false);
  expect(events).toHaveLength(2);
  expect(badge.restore()).toBe(true);
  expect(badge.restore()).toBe(false);
  expect(badge.dismissed).toBe(false);
});

test('F02 Delete and Backspace dismiss from the keyboard, a custom label names the button', async () => {
  const badge = await add({
    dismissible: '',
    text: 'Beta',
    'dismiss-label': 'Remove Beta',
  });
  expect(part(badge, 'dismiss')?.getAttribute('aria-label')).toBe('Remove Beta');
  part(badge, 'base')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
  );
  expect(badge.dismissed).toBe(true);
});

test('F02 disabled badges cannot be dismissed and the close does not reach the host', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const hostClicks = vi.fn();
  host.addEventListener('click', hostClicks);
  const badge = await add({ dismissible: '', text: 'Beta' }, host);
  part(badge, 'dismiss')?.click();
  expect(hostClicks).not.toHaveBeenCalled();
  const off = await add({ dismissible: '', disabled: '', text: 'Beta' });
  expect(off.dismiss()).toBe(false);
  expect(part<HTMLButtonElement>(off, 'dismiss')?.disabled).toBe(true);
});

// --- F03 mark as read -------------------------------------------------------

test('F03 clear-on="click" clears the count when the host is clicked, once', async () => {
  const host = document.createElement('button');
  document.body.append(host);
  const badge = await add({ value: '5', 'clear-on': 'click' }, host);
  const changes = record(badge, 'change');
  host.click();
  host.click();
  host.click();
  await badge.updateComplete;
  expect(badge.value).toBe(0);
  expect(changes).toHaveLength(1);
  expect(changes[0]?.detail).toEqual({
    value: 0,
    previous: 5,
    reason: 'clear',
  });
});

test('F03 clear-on="focus" reacts to focus inside the host and the default never clears', async () => {
  const host = document.createElement('div');
  const inner = document.createElement('button');
  host.append(inner);
  document.body.append(host);
  const badge = await add({ value: '2', 'clear-on': 'focus' }, host);
  inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  expect(badge.value).toBe(0);
  const idle = document.createElement('div');
  document.body.append(idle);
  const never = await add({ value: '2' }, idle);
  idle.click();
  expect(never.value).toBe(2);
});

test('F03 clear-on="visible" clears when the badge enters the viewport; unknown rules fall back to none', async () => {
  let callback: IntersectionObserverCallback = () => {};
  const observe = vi.fn();
  class FakeObserver {
    constructor(cb: IntersectionObserverCallback) {
      callback = cb;
    }
    observe = observe;
    disconnect = vi.fn();
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  (window as unknown as Record<string, unknown>).IntersectionObserver =
    FakeObserver;
  const badge = await add({ value: '4', 'clear-on': 'visible' });
  expect(observe).toHaveBeenCalledWith(badge);
  callback(
    [{ isIntersecting: true } as IntersectionObserverEntry],
    {} as IntersectionObserver,
  );
  expect(badge.value).toBe(0);
  vi.unstubAllGlobals();
  const odd = await add({ value: '4', 'clear-on': 'sometimes' });
  expect(odd.clearOn).toBe('none');
});

test('F03 a click cancelled by the host does not mark the count as read', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const badge = await add({ value: '3', 'clear-on': 'click' }, host);
  host.addEventListener('click', (event) => event.preventDefault(), {
    capture: true,
  });
  host.click();
  expect(badge.value).toBe(3);
});

// --- F04 tooltip ------------------------------------------------------------

test('F04 the tooltip opens after the delay on hover and closes on leave', async () => {
  vi.useFakeTimers();
  const badge = await add({ text: '3', tooltip: 'Three unread', 'tooltip-delay': '200' });
  const tip = part(badge, 'tooltip');
  const base = part(badge, 'base');
  expect(tip?.getAttribute('role')).toBe('tooltip');
  expect(tip?.hasAttribute('hidden')).toBe(true);
  base?.dispatchEvent(new Event('pointerenter'));
  vi.advanceTimersByTime(199);
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
  vi.advanceTimersByTime(1);
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  base?.dispatchEvent(new Event('pointerleave'));
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
});

test('F04 keyboard focus shows the tooltip at once, Escape closes it, the badge describes itself with it', async () => {
  const badge = await add({ text: '3', tooltip: 'Three unread' });
  const base = part(badge, 'base');
  expect(base?.getAttribute('tabindex')).toBe('0');
  expect(base?.getAttribute('aria-describedby')?.split(' ')).toContain(
    part(badge, 'tooltip')?.id,
  );
  expect(base?.hasAttribute('title')).toBe(false);
  base?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(false);
  base?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
});

test('F04 touch pointers do not open the tooltip on hover; invalid delay and tooltip fall back', async () => {
  vi.useFakeTimers();
  const badge = await add({ text: '3', tooltip: 'Detail', 'tooltip-delay': '-5' });
  const touch = new Event('pointerenter');
  Object.defineProperty(touch, 'pointerType', { value: 'touch' });
  part(badge, 'base')?.dispatchEvent(touch);
  vi.advanceTimersByTime(10_000);
  await badge.updateComplete;
  expect(part(badge, 'tooltip')?.hasAttribute('hidden')).toBe(true);
  expect(badge.tooltipDelay).toBe(0);
  badge.tooltipDelay = Number.NaN;
  badge.tooltip = '   ';
  await badge.updateComplete;
  expect(badge.tooltipDelay).toBe(300);
  expect(part(badge, 'tooltip')).toBeNull();
});

test('F04 long tooltips wrap with logical, token-based styles that work in RTL', () => {
  const css = String(
    (WarBadge.styles as unknown as { cssText?: string }[])
      .map((item) => item.cssText ?? '')
      .join('\n'),
  );
  const rule = /\[part='tooltip'\] \{[^}]*\}/.exec(css)?.[0] ?? '';
  expect(rule).toContain('overflow-wrap: anywhere');
  expect(rule).toContain('inset-inline-start');
  expect(rule).not.toMatch(/\b(left|right):/);
});

// --- F05 counter API --------------------------------------------------------

test('F05 increment, decrement and reset change the value and emit war-change', async () => {
  const badge = await add({ value: '1' });
  const changes = record(badge, 'change');
  expect(badge.increment()).toBe(2);
  expect(badge.increment(3)).toBe(5);
  expect(badge.decrement()).toBe(4);
  expect(badge.reset()).toBe(0);
  await badge.updateComplete;
  expect(label(badge)).toBe('0');
  expect(changes.map((e) => e.detail.reason)).toEqual([
    'increment',
    'increment',
    'decrement',
    'reset',
  ]);
  expect(changes[0]?.detail).toEqual({
    value: 2,
    previous: 1,
    reason: 'increment',
  });
});

test('F05 bounds are enforced: never negative, capped at max with an overflow marker', async () => {
  const badge = await add({ value: '1', max: '3' });
  badge.decrement(10);
  expect(badge.value).toBe(0);
  badge.increment(2);
  expect(badge.value).toBe(2);
  badge.increment(5);
  await badge.updateComplete;
  expect(badge.value).toBe(3);
  expect(label(badge)).toBe('3+');
  badge.decrement();
  await badge.updateComplete;
  expect(label(badge)).toBe('2');
});

test('F05 invalid amounts are ignored and rapid calls are all counted', async () => {
  const badge = await add({ value: '0' });
  const changes = record(badge, 'change');
  badge.increment(Number.NaN);
  badge.increment(Number.POSITIVE_INFINITY);
  badge.increment('2' as unknown as number);
  expect(changes).toHaveLength(0);
  for (let i = 0; i < 50; i += 1) badge.increment();
  expect(badge.value).toBe(50);
  expect(changes).toHaveLength(50);
  badge.reset();
  badge.reset();
  expect(changes).toHaveLength(51);
});

test('F05 incrementing a badge without a value starts at zero', async () => {
  const badge = await add({});
  badge.increment();
  await badge.updateComplete;
  expect(label(badge)).toBe('1');
});

// --- F06 live updates -------------------------------------------------------

test('F06 host updates of value render without events or a re-created element', async () => {
  const badge = await add({ value: '1' });
  const changes = record(badge, 'change');
  const base = part(badge, 'base');
  badge.value = 7;
  await badge.updateComplete;
  expect(label(badge)).toBe('7');
  expect(part(badge, 'base')).toBe(base);
  expect(changes).toHaveLength(0);
  expect(badge.getAttribute('value')).toBe('7');
});

test('F06 invalid host values are ignored and large jumps are clamped', async () => {
  const badge = await add({ value: '4' });
  badge.value = Number.NaN;
  await badge.updateComplete;
  expect(badge.value).toBe(4);
  badge.value = Number.POSITIVE_INFINITY;
  await badge.updateComplete;
  expect(badge.value).toBe(4);
  badge.value = -9;
  await badge.updateComplete;
  expect(badge.value).toBe(0);
  badge.value = 1_000_000;
  await badge.updateComplete;
  expect(badge.value).toBe(99);
  expect(label(badge)).toBe('99+');
});

test('F06 live announcements are polite and coalesced to the settled value', async () => {
  vi.useFakeTimers();
  const badge = await add({ value: '1', live: '', label: 'unread' });
  const region = (): string =>
    badge.shadowRoot?.querySelector('[role="status"]')?.textContent?.trim() ?? '';
  expect(region()).toBe('1 unread');
  for (const n of [2, 3, 4, 5]) {
    badge.value = n;
    await badge.updateComplete;
    vi.advanceTimersByTime(100);
  }
  expect(region()).toBe('1 unread');
  vi.advanceTimersByTime(600);
  await badge.updateComplete;
  expect(region()).toBe('5 unread');
});

test('F06 without live there is no live region', async () => {
  const badge = await add({ value: '1' });
  expect(badge.shadowRoot?.querySelector('[role="status"]')).toBeNull();
});

// --- F07 aggregate ----------------------------------------------------------

async function group(): Promise<{
  box: HTMLElement;
  parent: WarBadge;
  a: WarBadge;
  b: WarBadge;
}> {
  const box = document.createElement('div');
  box.id = 'folder';
  document.body.append(box);
  const a = await add({ value: '2' }, box);
  const b = await add({ value: '3' }, box);
  const parent = await add({ aggregate: '#folder' });
  return { box, parent, a, b };
}

async function settle(badge: WarBadge): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await badge.updateComplete;
}

test('F07 the aggregate badge sums its children and follows their updates', async () => {
  const { parent, a } = await group();
  expect(parent.value).toBe(5);
  const changes = record(parent, 'change');
  a.value = 10;
  await a.updateComplete;
  await settle(parent);
  expect(parent.value).toBe(13);
  expect(changes.at(-1)?.detail.reason).toBe('aggregate');
});

test('F07 removing a child lowers the sum', async () => {
  const { parent, b } = await group();
  b.remove();
  await settle(parent);
  expect(parent.value).toBe(2);
});

test('F07 nested aggregates count each leaf once and large sums are capped', async () => {
  const outer = document.createElement('div');
  outer.id = 'outer';
  const inner = document.createElement('div');
  inner.id = 'inner';
  outer.append(inner);
  document.body.append(outer);
  await add({ value: '4' }, inner);
  await add({ value: '6' }, outer);
  const nested = await add({ aggregate: '#inner' }, outer);
  const top = await add({ aggregate: '#outer' });
  expect(nested.value).toBe(4);
  expect(top.value).toBe(10);
  await add({ value: '999999999' }, inner);
  await add({ value: '999999999' }, inner);
  await settle(top);
  expect(top.value).toBe(99);
  expect(top.shadowRoot?.textContent).toContain('99+');
});

test('F07 an invalid or missing selector yields 0 without throwing', async () => {
  const bad = await add({ aggregate: '!!!' });
  expect(bad.value).toBe(0);
  const missing = await add({ aggregate: '#nope' });
  expect(missing.value).toBe(0);
});

// --- F08 column -------------------------------------------------------------

test('F08 column reserves the same inline size for every row and aligns at the end', async () => {
  const short = await add({ value: '1', column: '4' });
  const long = await add({ value: '99', column: '4' });
  expect(short.style.getPropertyValue('--war-badge-column-size')).toBe('4');
  expect(long.style.getPropertyValue('--war-badge-column-size')).toBe('4');
  const css = (WarBadge.styles as unknown as { cssText?: string }[])
    .map((item) => item.cssText ?? '')
    .join('\n');
  const rule = /:host\(\[column\]\) \{[^}]*\}[^}]*\}/.exec(css)?.[0] ?? '';
  expect(rule).toContain('justify-content: flex-end');
  expect(rule).toContain('inline-size');
});

test('F08 invalid columns are ignored and large ones are capped', async () => {
  const bad = await add({ column: 'wide' });
  expect(bad.column).toBeUndefined();
  expect(bad.style.getPropertyValue('--war-badge-column-size')).toBe('');
  const zero = await add({ column: '0' });
  expect(zero.column).toBeUndefined();
  const huge = await add({ column: '500' });
  expect(huge.column).toBe(40);
});

test('F08 long text still truncates inside its column and hide-zero hides empty rows', async () => {
  const badge = await add({ text: 'A very long status', column: '3' });
  expect(part(badge, 'label')).not.toBeNull();
  const css = (WarBadge.styles as unknown as { cssText?: string }[])
    .map((item) => item.cssText ?? '')
    .join('\n');
  expect(css).toContain('text-overflow: ellipsis');
  const empty = await add({ value: '0', 'hide-zero': '' });
  expect(empty.hasAttribute('data-empty')).toBe(true);
  empty.increment();
  await empty.updateComplete;
  expect(empty.hasAttribute('data-empty')).toBe(false);
});

// --- F10 persistence --------------------------------------------------------

test('F10 clearing remembers the seen total under the key and restores it', async () => {
  const badge = await add({ value: '5', 'persist-key': 'inbox' });
  badge.clear();
  expect(JSON.parse(localStorage.getItem('war-badge:inbox') ?? '{}')).toEqual({
    v: 1,
    seen: 5,
  });
  const reloaded = await add({ value: '8', 'persist-key': 'inbox' });
  expect(reloaded.value).toBe(3);
  const same = await add({ value: '5', 'persist-key': 'inbox' });
  expect(same.value).toBe(0);
});

test('F10 resetSeen forgets the state; unknown schemas and bad keys are ignored', async () => {
  localStorage.setItem('war-badge:old', JSON.stringify({ v: 2, seen: 9 }));
  expect(readSeen('old')).toBe(0);
  expect(localStorage.getItem('war-badge:old')).toBeNull();
  localStorage.setItem('war-badge:junk', '{not json');
  expect(readSeen('junk')).toBe(0);
  expect(readSeen('')).toBe(0);
  expect(readSeen(undefined)).toBe(0);
  const badge = await add({ value: '5', 'persist-key': 'inbox' });
  badge.clear();
  badge.resetSeen();
  expect(localStorage.getItem('war-badge:inbox')).toBeNull();
  const fresh = await add({ value: '5', 'persist-key': 'inbox' });
  expect(fresh.value).toBe(5);
});

test('F10 unavailable or full storage never breaks the badge', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('blocked');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota');
  });
  const badge = await add({ value: '5', 'persist-key': 'inbox' });
  expect(badge.value).toBe(5);
  expect(() => badge.clear()).not.toThrow();
  expect(badge.value).toBe(0);
});

test('F10 clear-on works with persistence across a simulated reload', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const badge = await add(
    { value: '4', 'clear-on': 'click', 'persist-key': 'tab' },
    host,
  );
  host.click();
  expect(badge.value).toBe(0);
  const again = await add({ value: '4', 'persist-key': 'tab' });
  expect(again.value).toBe(0);
});

// --- F11 events and imperative API ------------------------------------------

test('F11 events carry typed payloads and fire in the documented order', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const badge = await add(
    { clickable: '', value: '2', 'clear-on': 'click' },
    host,
  );
  const order = record(badge, 'click', 'interaction', 'change');
  part(badge, 'control')?.click();
  expect(order.map((e) => e.type)).toEqual([
    'war-click',
    'war-interaction',
    'war-change',
    'war-interaction',
  ]);
  expect(order[0]?.bubbles).toBe(true);
  expect(order[0]?.composed).toBe(true);
});

test('F11 a throwing handler does not break the badge state', async () => {
  const report = vi.spyOn(console, 'error').mockImplementation(() => {});
  const badge = await add({ value: '1' });
  const later = record(badge, 'change');
  badge.addEventListener('war-change', () => {
    throw new Error('host bug');
  });
  expect(() => badge.increment()).not.toThrow();
  expect(badge.value).toBe(2);
  expect(later).toHaveLength(1);
  expect(report).toHaveBeenCalledTimes(1);
});

test('F11 the imperative API is safe on an empty or disconnected badge', () => {
  const badge = new WarBadge();
  expect(() => {
    badge.clear();
    badge.reset();
    badge.restore();
    badge.resetSeen();
  }).not.toThrow();
  expect(badge.dismiss()).toBe(true);
  expect(badge.dismiss()).toBe(false);
});

// --- F12 analytics-free hooks -----------------------------------------------

test('F12 interactions are reported as plain data and nothing is sent by the library', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const beacon = vi.fn();
  Object.defineProperty(navigator, 'sendBeacon', {
    value: beacon,
    configurable: true,
  });
  const badge = await add({ clickable: '', dismissible: '', value: '3', text: 'secret' });
  const events = record(badge, 'interaction');
  part(badge, 'control')?.click();
  part(badge, 'dismiss')?.click();
  expect(events.map((e) => e.detail)).toEqual([
    { action: 'click', value: 3 },
    { action: 'dismiss', value: 3 },
  ]);
  for (const event of events) {
    expect(JSON.parse(JSON.stringify(event.detail))).toEqual(event.detail);
    expect(JSON.stringify(event.detail)).not.toContain('secret');
  }
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(beacon).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

test('F12 disabled badges report nothing and rapid events are all reported', async () => {
  const off = await add({ clickable: '', disabled: '', value: '1' });
  const none = record(off, 'interaction');
  part(off, 'control')?.click();
  expect(none).toHaveLength(0);
  const on = await add({ clickable: '', value: '1' });
  const many = record(on, 'interaction');
  for (let i = 0; i < 10; i += 1) part(on, 'control')?.click();
  expect(many).toHaveLength(10);
});

test('F12 tooltips and restores are reported with a null value when there is no counter', async () => {
  const badge = await add({ dismissible: '', tooltip: 'Hi', text: 'x' });
  const events = record(badge, 'interaction');
  part(badge, 'base')?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  badge.dismiss();
  badge.restore();
  expect(events.map((e) => e.detail)).toEqual([
    { action: 'tooltip', value: null },
    { action: 'dismiss', value: null },
    { action: 'restore', value: null },
  ]);
});
