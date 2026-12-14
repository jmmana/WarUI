import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  WarBackToTop,
  type WarBackToTopScrollDetail,
  type WarBackToTopScrollResult,
  type WarBackToTopVisibilityDetail,
} from './war-back-to-top.js';
import {
  adaptiveDuration,
  easingFunction,
  normalizeEasing,
} from './scroll-motion.js';

const wait = (ms = 30): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

function geometry(scrollHeight: number, client = 800): void {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: scrollHeight,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, 'clientHeight', {
    value: client,
    configurable: true,
  });
}

interface FakeWindow {
  calls: ScrollToOptions[];
  set(top: number): void;
}

/** Window scrolling that actually moves `scrollY` so arrival can be observed. */
function fakeWindow(start = 0): FakeWindow {
  let y = start;
  Object.defineProperty(window, 'scrollY', {
    get: () => y,
    configurable: true,
  });
  const calls: ScrollToOptions[] = [];
  window.scrollTo = ((options: ScrollToOptions) => {
    calls.push(options);
    y = Math.max(0, options.top ?? 0);
  }) as typeof window.scrollTo;
  return {
    calls,
    set: (top) => {
      y = top;
    },
  };
}

async function add(
  attributes: Record<string, string> = {},
): Promise<WarBackToTop> {
  const el = new WarBackToTop();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  await wait();
  return el;
}

function button(el: WarBackToTop): HTMLButtonElement {
  const native = el.shadowRoot?.querySelector('button');
  if (!native) throw new Error('missing button');
  return native;
}

function ends(el: WarBackToTop): WarBackToTopScrollResult[] {
  const log: WarBackToTopScrollResult[] = [];
  el.addEventListener('war-scroll-end', (event) =>
    log.push((event as CustomEvent<WarBackToTopScrollResult>).detail),
  );
  return log;
}

function starts(el: WarBackToTop): WarBackToTopScrollDetail[] {
  const log: WarBackToTopScrollDetail[] = [];
  el.addEventListener('war-scroll-to-top', (event) =>
    log.push((event as CustomEvent<WarBackToTopScrollDetail>).detail),
  );
  return log;
}

function reduceMotion(): void {
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
}

/** Places an element at a page offset; its viewport position follows the scroll like a real one. */
function placed(el: HTMLElement, pageTop: number): void {
  el.getBoundingClientRect = () => {
    const top = pageTop - window.scrollY;
    return { top, bottom: top + 50, height: 50 } as DOMRect;
  };
}

beforeEach(() => {
  geometry(4000);
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  history.replaceState(null, '', '/');
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// BACK-A02-F01 smooth scroll
test('BACK-A02-F01 duration-ms animates to the top and reports completion', async () => {
  const win = fakeWindow(1000);
  const el = await add({ 'duration-ms': '80' });
  const log = starts(el);
  const done = ends(el);
  const result = await el.scrollToTop();
  expect(result).toEqual({ status: 'completed', top: 0, trigger: 'api' });
  expect(log).toHaveLength(1);
  expect(log[0]?.durationMs).toBe(80);
  expect(win.calls.length).toBeGreaterThan(2);
  expect(win.calls.every((c) => c.behavior === 'instant')).toBe(true);
  const tops = win.calls.map((c) => c.top ?? 0);
  expect(tops[tops.length - 1]).toBe(0);
  expect(tops).toEqual([...tops].sort((a, b) => b - a));
  expect(done).toEqual([result]);
});

test('BACK-A02-F01 without duration-ms the browser animates (smooth) and arrival is reported', async () => {
  const win = fakeWindow(1000);
  const el = await add();
  expect((await el.scrollToTop()).status).toBe('completed');
  expect(win.calls).toEqual([{ top: 0, behavior: 'smooth' }]);
});

test('BACK-A02-F01 reduced motion jumps instantly even with a duration', async () => {
  const win = fakeWindow(1000);
  reduceMotion();
  const el = await add({ 'duration-ms': '500' });
  const log = starts(el);
  expect(await el.scrollToTop()).toEqual({
    status: 'completed',
    top: 0,
    trigger: 'api',
  });
  expect(win.calls).toEqual([{ top: 0, behavior: 'auto' }]);
  expect(log[0]?.durationMs).toBe(0);
});

test('BACK-A02-F01 invalid or negative durations fall back to the browser animation', async () => {
  const win = fakeWindow(500);
  const bad = await add({ 'duration-ms': 'abc' });
  const negative = await add({ 'duration-ms': '-50' });
  const log = starts(bad);
  starts(negative);
  await bad.scrollToTop();
  win.set(500);
  await negative.scrollToTop();
  expect(log[0]?.durationMs).toBe(0);
  expect(win.calls.map((c) => c.behavior)).toEqual(['smooth', 'smooth']);
});

test('BACK-A02-F01 scrollBehavior auto jumps without animating', async () => {
  const win = fakeWindow(500);
  const el = await add({ 'scroll-behavior': 'auto', 'duration-ms': '300' });
  await el.scrollToTop();
  expect(win.calls).toEqual([{ top: 0, behavior: 'auto' }]);
});

// BACK-A02-F02 custom target
test('BACK-A02-F02 scrolls to the target minus the offset and reports it', async () => {
  const win = fakeWindow(1000);
  const heading = document.createElement('h2');
  heading.id = 'intro';
  placed(heading, 1500);
  document.body.append(heading);
  const el = await add({ target: '#intro', 'offset-px': '80' });
  const log = starts(el);
  const result = await el.scrollToTop();
  expect(win.calls).toEqual([{ top: 1420, behavior: 'smooth' }]);
  expect(log[0]?.top).toBe(1420);
  expect(log[0]?.target).toBe(heading);
  expect(result).toEqual({ status: 'completed', top: 1420, trigger: 'api' });
});

test('BACK-A02-F02 the destination stays within the scrollable range', async () => {
  const win = fakeWindow(1000);
  const far = document.createElement('div');
  far.id = 'far';
  placed(far, 99_999);
  const above = document.createElement('div');
  above.id = 'above';
  placed(above, -99_999);
  document.body.append(far, above);
  const el = await add({ target: '#far' });
  await el.scrollToTop();
  el.target = '#above';
  await el.scrollToTop();
  expect(win.calls.map((c) => c.top)).toEqual([3200, 0]);
});

test('BACK-A02-F02 a missing, hidden or invalid target scrolls nothing', async () => {
  const win = fakeWindow(1000);
  const hidden = document.createElement('section');
  hidden.id = 'hidden';
  hidden.hidden = true;
  placed(hidden, 10);
  const wrapper = document.createElement('div');
  wrapper.style.display = 'none';
  const inner = document.createElement('p');
  inner.id = 'inner';
  wrapper.append(inner);
  document.body.append(hidden, wrapper);
  const el = await add({ target: '#nope' });
  const log = starts(el);
  for (const selector of ['#nope', '#hidden', '#inner', '[[bad']) {
    el.target = selector;
    expect(await el.scrollToTop()).toEqual({
      status: 'unavailable',
      top: 1000,
      trigger: 'api',
    });
  }
  expect(win.calls).toEqual([]);
  expect(log).toEqual([]);
});

test('BACK-A02-F02 an element can be passed as the target and the button keeps an accessible name', async () => {
  const win = fakeWindow(100);
  const section = document.createElement('section');
  placed(section, 400);
  document.body.append(section);
  const el = await add();
  el.target = section;
  await el.scrollToTop();
  expect(win.calls).toEqual([{ top: 400, behavior: 'smooth' }]);
  expect(button(el).getAttribute('aria-label')).toBe('Back to top');
});

// BACK-A02-F03 easing
test('BACK-A02-F03 named curves are data with the expected shape', () => {
  const linear = easingFunction('linear');
  expect(linear(0.5)).toBeCloseTo(0.5, 5);
  expect(easingFunction('ease-in')(0.5)).toBeLessThan(0.5);
  expect(easingFunction('ease-out')(0.5)).toBeGreaterThan(0.5);
  expect(easingFunction('ease-in-out')(0.5)).toBeCloseTo(0.5, 5);
  expect(easingFunction('cubic-bezier(0.25, 0.1, 0.25, 1)')(0.5)).toBeCloseTo(
    0.8,
    1,
  );
});

test('BACK-A02-F03 curves clamp progress and invalid curves use the default', () => {
  for (const curve of ['linear', 'cubic-bezier(0, 2, 1, -1)']) {
    const ease = easingFunction(curve);
    expect([ease(-1), ease(0), ease(1), ease(5)]).toEqual([0, 0, 1, 1]);
  }
  expect(normalizeEasing('cubic-bezier(2, 0, 0, 1)')).toBe('ease-in-out');
  expect(normalizeEasing('cubic-bezier(0, 0, 0)')).toBe('ease-in-out');
  expect(normalizeEasing('bounce')).toBe('ease-in-out');
  expect(normalizeEasing(42)).toBe('ease-in-out');
  expect(normalizeEasing(' Linear ')).toBe('Linear');
  expect(easingFunction('bounce')(0.5)).toBe(
    easingFunction('ease-in-out')(0.5),
  );
});

test('BACK-A02-F03 the easing property is validated on the element', async () => {
  const el = await add({ easing: 'cubic-bezier(0.1, 0.2, 0.3, 0.4)' });
  expect(el.easing).toBe('cubic-bezier(0.1, 0.2, 0.3, 0.4)');
  el.easing = 'nonsense';
  await el.updateComplete;
  expect(el.easing).toBe('ease-in-out');
});

test('BACK-A02-F03 linear easing progresses evenly while ease-in starts slower', async () => {
  const run = async (easing: string): Promise<number[]> => {
    const win = fakeWindow(1000);
    const el = await add({ easing, 'duration-ms': '200' });
    // A controlled clock: every read advances 25 ms, so the frames sample the
    // curve at the same progress values on every run, whatever the CI load.
    let clock = 0;
    const now = vi.spyOn(window.performance, 'now').mockImplementation(() => {
      clock += 25;
      return clock;
    });
    try {
      await el.scrollToTop();
    } finally {
      now.mockRestore();
    }
    el.remove();
    return win.calls.map((c) => c.top ?? 0);
  };
  const linear = await run('linear');
  const slow = await run('ease-in');
  const early = (tops: number[]): number => 1000 - (tops[0] ?? 1000);
  expect(early(slow)).toBeLessThan(early(linear));
  expect(linear[linear.length - 1]).toBe(0);
  expect(slow[slow.length - 1]).toBe(0);
});

// BACK-A02-F04 adaptive duration
test('BACK-A02-F04 duration is distance over speed within the caps', () => {
  expect(adaptiveDuration(1000, 2, 200, 800)).toBe(500);
  expect(adaptiveDuration(100, 2, 200, 800)).toBe(200);
  expect(adaptiveDuration(100_000, 2, 200, 800)).toBe(800);
  expect(adaptiveDuration(-1000, 2, 200, 800)).toBe(500);
  expect(adaptiveDuration(0, 2, 200, 800)).toBe(200);
});

test('BACK-A02-F04 invalid numbers use the defaults and max never drops below min', () => {
  expect(adaptiveDuration(1000, Number.NaN, 200, 1000)).toBe(500);
  expect(adaptiveDuration(1000, 0, 200, 1000)).toBe(1000);
  expect(adaptiveDuration(10_000, 2, 300, 100)).toBe(300);
  expect(adaptiveDuration(10_000, 2, Number.NaN, Number.NaN)).toBe(1000);
});

test('BACK-A02-F04 adaptive-duration scales the animation with the distance', async () => {
  const win = fakeWindow(100);
  const el = await add({
    'adaptive-duration': '',
    'speed-px-per-ms': '10',
    'min-duration-ms': '20',
    'max-duration-ms': '60',
  });
  const log = starts(el);
  await el.scrollToTop();
  win.set(300);
  await el.scrollToTop();
  win.set(3000);
  await el.scrollToTop();
  expect(log.map((d) => d.durationMs)).toEqual([20, 30, 60]);
});

// BACK-A02-F05 interrupt
test('BACK-A02-F05 a wheel, touch or scroll key interrupts and reports it', async () => {
  for (const make of [
    () => new Event('wheel'),
    () => new Event('touchstart'),
    () => new KeyboardEvent('keydown', { key: 'ArrowDown' }),
    () => new KeyboardEvent('keydown', { key: 'PageUp' }),
  ]) {
    const win = fakeWindow(3000);
    const el = await add({ 'duration-ms': '2000' });
    const done = ends(el);
    const pending = el.scrollToTop();
    await wait(40);
    window.dispatchEvent(make());
    window.dispatchEvent(make());
    const result = await pending;
    expect(result.status).toBe('interrupted');
    expect(result.top).toBeGreaterThan(0);
    expect(done).toHaveLength(1);
    const writes = win.calls.length;
    await wait(60);
    expect(win.calls).toHaveLength(writes);
    el.remove();
  }
});

test('BACK-A02-F05 other keys and typing in fields do not interrupt', async () => {
  fakeWindow(1000);
  const field = document.createElement('input');
  document.body.append(field);
  const el = await add({ 'duration-ms': '100' });
  const pending = el.scrollToTop();
  await wait(20);
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  field.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      composed: true,
    }),
  );
  expect((await pending).status).toBe('completed');
});

test('BACK-A02-F05 interruptible="false" ignores user input', async () => {
  fakeWindow(1000);
  const el = await add({ 'duration-ms': '100', interruptible: 'false' });
  expect(el.interruptible).toBe(false);
  const pending = el.scrollToTop();
  await wait(20);
  window.dispatchEvent(new Event('wheel'));
  expect((await pending).status).toBe('completed');
});

test('BACK-A02-F05 interruption is also reported for the native smooth scroll', async () => {
  let y = 1000;
  Object.defineProperty(window, 'scrollY', {
    get: () => y,
    configurable: true,
  });
  window.scrollTo = vi.fn(() => {
    y = 900;
  });
  const el = await add();
  const pending = el.scrollToTop();
  await wait(20);
  window.dispatchEvent(new Event('wheel'));
  expect(await pending).toEqual({
    status: 'interrupted',
    top: 900,
    trigger: 'api',
  });
});

// BACK-A02-F06 focus
test('BACK-A02-F06 focus-target receives focus after the button is activated', async () => {
  fakeWindow(1000);
  const main = document.createElement('main');
  main.id = 'main';
  document.body.append(main);
  const el = await add({ 'focus-target': '#main' });
  button(el).focus();
  button(el).click();
  expect(document.activeElement).toBe(main);
  expect(main.getAttribute('tabindex')).toBe('-1');
  main.blur();
  expect(main.hasAttribute('tabindex')).toBe(false);
});

test('BACK-A02-F06 a missing or hidden focus target falls back to the scrolled region', async () => {
  fakeWindow(1000);
  const hidden = document.createElement('div');
  hidden.id = 'hidden';
  hidden.hidden = true;
  document.body.append(hidden);
  for (const selector of ['#nope', '#hidden', '[[bad']) {
    const el = await add({ 'focus-target': selector });
    button(el).focus();
    button(el).click();
    expect(document.activeElement).toBe(document.body);
    document.body.blur();
    el.remove();
  }
});

test('BACK-A02-F06 focus is moved without scrolling and also under reduced motion', async () => {
  fakeWindow(1000);
  reduceMotion();
  const main = document.createElement('main');
  document.body.append(main);
  const focus = vi.spyOn(main, 'focus');
  const el = await add({ 'focus-target': 'main' });
  button(el).focus();
  button(el).click();
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
});

test('BACK-A02-F06 programmatic scrolling never moves focus even with a focus target', async () => {
  fakeWindow(1000);
  const main = document.createElement('main');
  const field = document.createElement('input');
  document.body.append(main, field);
  const el = await add({ 'focus-target': 'main' });
  field.focus();
  await el.scrollToTop();
  expect(document.activeElement).toBe(field);
});

// BACK-A02-F07 hash
async function click(el: WarBackToTop): Promise<WarBackToTopScrollResult> {
  const done = new Promise<WarBackToTopScrollResult>((resolve) =>
    el.addEventListener(
      'war-scroll-end',
      (event) =>
        resolve((event as CustomEvent<WarBackToTopScrollResult>).detail),
      { once: true },
    ),
  );
  button(el).click();
  const result = await done;
  await wait(0);
  return result;
}

test('BACK-A02-F07 hash-mode clear removes the hash after a completed scroll', async () => {
  fakeWindow(1000);
  history.replaceState({ route: 1 }, '', '/page?x=1#section');
  const el = await add({ 'hash-mode': 'clear' });
  expect((await click(el)).status).toBe('completed');
  expect(location.hash).toBe('');
  expect(location.pathname + location.search).toBe('/page?x=1');
  expect(history.state).toEqual({ route: 1 });
});

test('BACK-A02-F07 hash-mode set writes the id of the target', async () => {
  fakeWindow(1000);
  const heading = document.createElement('h2');
  heading.id = 'top section';
  placed(heading, 100);
  document.body.append(heading);
  const el = await add({ 'hash-mode': 'set', target: 'h2' });
  await click(el);
  expect(location.hash).toBe('#top%20section');
});

test('BACK-A02-F07 keep, an invalid mode, a target without id and programmatic calls leave the hash alone', async () => {
  fakeWindow(1000);
  history.replaceState(null, '', '/#keep');
  const plain = await add({ 'hash-mode': 'bogus' });
  expect(plain.hashMode).toBe('keep');
  await click(plain);
  expect(location.hash).toBe('#keep');
  const noId = document.createElement('div');
  placed(noId, 10);
  document.body.append(noId);
  const set = await add({ 'hash-mode': 'set', target: 'div' });
  await click(set);
  expect(location.hash).toBe('#keep');
  const clear = await add({ 'hash-mode': 'clear' });
  await clear.scrollToTop();
  expect(location.hash).toBe('#keep');
});

test('BACK-A02-F07 an interrupted scroll does not touch the hash', async () => {
  fakeWindow(3000);
  history.replaceState(null, '', '/#keep');
  const el = await add({ 'hash-mode': 'clear', 'duration-ms': '2000' });
  const done = ends(el);
  button(el).click();
  await wait(30);
  window.dispatchEvent(new Event('wheel'));
  await wait(30);
  expect(done[0]?.status).toBe('interrupted');
  expect(location.hash).toBe('#keep');
});

test('BACK-A02-F07 hash-history chooses between replace and push', async () => {
  fakeWindow(1000);
  history.replaceState(null, '', '/#a');
  const push = vi.spyOn(history, 'pushState');
  const replace = vi.spyOn(history, 'replaceState');
  const replacing = await add({ 'hash-mode': 'clear' });
  await click(replacing);
  expect(replace).toHaveBeenCalledTimes(1);
  expect(push).not.toHaveBeenCalled();
  history.replaceState(null, '', '/#a');
  replace.mockClear();
  const pushing = await add({ 'hash-mode': 'clear', 'hash-history': 'push' });
  await click(pushing);
  expect(push).toHaveBeenCalledTimes(1);
  expect(replace).not.toHaveBeenCalled();
});

test('BACK-A02-F07 history failures are swallowed', async () => {
  fakeWindow(1000);
  history.replaceState(null, '', '/#a');
  vi.spyOn(history, 'replaceState').mockImplementation(() => {
    throw new DOMException('denied', 'SecurityError');
  });
  const el = await add({ 'hash-mode': 'clear' });
  expect((await click(el)).status).toBe('completed');
});

// BACK-A02-F08 nested containers
function nested(): { outer: HTMLElement; inner: HTMLElement; order: string[] } {
  const order: string[] = [];
  const outer = document.createElement('div');
  outer.style.overflowY = 'auto';
  const inner = document.createElement('div');
  inner.id = 'inner';
  inner.style.overflowY = 'auto';
  outer.append(inner);
  document.body.append(outer);
  for (const [name, node] of [
    ['inner', inner],
    ['outer', outer],
  ] as const) {
    node.scrollTo = ((options: ScrollToOptions) => {
      order.push(name);
      node.scrollTop = options.top ?? 0;
    }) as typeof node.scrollTo;
  }
  return { outer, inner, order };
}

test('BACK-A02-F08 scroll-ancestors returns every scrolled container, innermost first and the window last', async () => {
  const win = fakeWindow(100);
  const { outer, inner, order } = nested();
  inner.scrollTop = 200;
  outer.scrollTop = 300;
  const el = await add({ container: '#inner', 'scroll-ancestors': '' });
  const original = window.scrollTo.bind(window);
  window.scrollTo = ((options: ScrollToOptions) => {
    order.push('window');
    original(options);
  }) as typeof window.scrollTo;
  await el.scrollToTop();
  expect(order).toEqual(['inner', 'outer', 'window']);
  expect([inner.scrollTop, outer.scrollTop, win.calls.length]).toEqual([
    0, 0, 1,
  ]);
});

test('BACK-A02-F08 without the flag, with unscrolled ancestors or with a target only the container moves', async () => {
  fakeWindow(100);
  const { outer, inner, order } = nested();
  inner.scrollTop = 200;
  outer.scrollTop = 300;
  const plain = await add({ container: '#inner' });
  await plain.scrollToTop();
  expect(order).toEqual(['inner']);
  order.length = 0;
  outer.scrollTop = 0;
  inner.scrollTop = 200;
  const flagged = await add({ container: '#inner', 'scroll-ancestors': '' });
  await flagged.scrollToTop();
  expect(order).toEqual(['inner']);
});

test('BACK-A02-F08 hidden ancestors and the window container are skipped', async () => {
  const win = fakeWindow(100);
  const { outer, inner, order } = nested();
  outer.style.display = 'none';
  inner.scrollTop = 50;
  const el = await add({ container: '#inner', 'scroll-ancestors': '' });
  await el.scrollToTop();
  expect(order).toEqual(['inner']);
  expect(win.calls).toHaveLength(1);
  const page = await add({ 'scroll-ancestors': '' });
  win.calls.length = 0;
  win.set(100);
  await page.scrollToTop();
  expect(win.calls).toHaveLength(1);
});

// BACK-A02-F09 restoration
test('BACK-A02-F09 back/forward navigation stops a running animation instead of fighting it', async () => {
  for (const type of ['popstate', 'pageshow']) {
    fakeWindow(3000);
    const el = await add({ 'duration-ms': '2000' });
    const pending = el.scrollToTop();
    await wait(30);
    window.dispatchEvent(new Event(type));
    expect((await pending).status).toBe('interrupted');
    el.remove();
  }
});

test('BACK-A02-F09 restore-scroll="off" ignores navigation events and invalid values mean auto', async () => {
  fakeWindow(1000);
  const off = await add({ 'duration-ms': '100', 'restore-scroll': 'off' });
  const pending = off.scrollToTop();
  await wait(20);
  window.dispatchEvent(new Event('popstate'));
  expect((await pending).status).toBe('completed');
  const bad = await add({ 'restore-scroll': 'sometimes' });
  expect(bad.restoreScroll).toBe('auto');
});

test('BACK-A02-F09 the visibility is re-read after the browser restores a position', async () => {
  const win = fakeWindow(0);
  const el = await add({ threshold: '300' });
  expect(el.shown).toBe(false);
  win.set(1500);
  window.dispatchEvent(new Event('pageshow'));
  await wait();
  expect(el.shown).toBe(true);
  expect(el.reason).toBe('threshold');
});

test('BACK-A02-F09 the component never changes history.scrollRestoration', async () => {
  history.scrollRestoration = 'manual';
  fakeWindow(100);
  const el = await add();
  await el.scrollToTop();
  expect(history.scrollRestoration).toBe('manual');
  history.scrollRestoration = 'auto';
});

// BACK-A02-F10 bottom companion
test('BACK-A02-F10 scroll-direction="down" shows far from the bottom and scrolls to the end', async () => {
  const win = fakeWindow(0);
  const el = await add({ 'scroll-direction': 'down', threshold: '300' });
  const log: WarBackToTopVisibilityDetail[] = [];
  el.addEventListener('war-visibility-change', (event) =>
    log.push((event as CustomEvent<WarBackToTopVisibilityDetail>).detail),
  );
  expect(el.shown).toBe(true);
  win.set(3000);
  window.dispatchEvent(new Event('scroll'));
  await wait();
  expect(el.shown).toBe(false);
  expect(log).toEqual([{ visible: false, reason: 'top', position: 3000 }]);
  win.set(1000);
  window.dispatchEvent(new Event('scroll'));
  await wait();
  expect(el.shown).toBe(true);
  const starting = starts(el);
  button(el).click();
  await wait(0);
  expect(win.calls).toEqual([{ top: 3200, behavior: 'smooth' }]);
  expect(starting[0]?.direction).toBe('down');
});

test('BACK-A02-F10 the companion has its own accessible name and an invalid value means up', async () => {
  const el = await add({ 'scroll-direction': 'down' });
  expect(button(el).getAttribute('aria-label')).toBe('Back to bottom');
  expect(el.getAttribute('scroll-direction')).toBe('down');
  const custom = await add({ 'scroll-direction': 'down', label: 'Latest' });
  expect(button(custom).getAttribute('aria-label')).toBe('Latest');
  const bad = await add({ 'scroll-direction': 'sideways' });
  expect(bad.scrollDirection).toBe('up');
  expect(button(bad).getAttribute('aria-label')).toBe('Back to top');
});

test('BACK-A02-F10 live content is re-measured when the scroll starts', async () => {
  const win = fakeWindow(0);
  const el = await add({ 'scroll-direction': 'down' });
  geometry(6000);
  await el.scrollToBottom();
  expect(win.calls[win.calls.length - 1]).toEqual({
    top: 5200,
    behavior: 'smooth',
  });
});

test('BACK-A02-F10 show-on-jump listens for Home or Page Up instead of End', async () => {
  const win = fakeWindow(200);
  geometry(1000);
  const el = await add({ 'scroll-direction': 'down', 'show-on-jump': '' });
  expect(el.shown).toBe(false);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
  win.set(100);
  window.dispatchEvent(new Event('scroll'));
  await wait();
  expect(el.shown).toBe(false);
  win.set(200);
  window.dispatchEvent(new Event('scroll'));
  await wait();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
  win.set(0);
  window.dispatchEvent(new Event('scroll'));
  await wait();
  expect(el.shown).toBe(true);
  expect(el.reason).toBe('jump');
});

test('BACK-A02-F10 reduced motion jumps to the end instantly', async () => {
  const win = fakeWindow(0);
  reduceMotion();
  const el = await add({ 'scroll-direction': 'down' });
  await el.scrollToBottom();
  expect(win.calls).toEqual([{ top: 3200, behavior: 'auto' }]);
});

// BACK-A02-F11 programmatic API
test('BACK-A02-F11 scrollToTop resolves with the outcome and never rejects', async () => {
  fakeWindow(800);
  const el = await add();
  const done = ends(el);
  const result = await el.scrollToTop();
  expect(result).toEqual({ status: 'completed', top: 0, trigger: 'api' });
  expect(done).toEqual([result]);
});

test('BACK-A02-F11 a call during a motion supersedes it; the new call completes', async () => {
  const win = fakeWindow(3000);
  const el = await add({ 'duration-ms': '300' });
  const done = ends(el);
  const first = el.scrollToTop();
  await wait(40);
  const second = el.scrollToTop();
  expect((await first).status).toBe('superseded');
  expect((await second).status).toBe('completed');
  expect(done.map((d) => d.status)).toEqual(['superseded', 'completed']);
  expect(win.calls[win.calls.length - 1]?.top).toBe(0);
});

test('BACK-A02-F11 a canceled war-scroll-to-top reports canceled and leaves a running motion alone', async () => {
  fakeWindow(3000);
  const el = await add({ 'duration-ms': '120' });
  const running = el.scrollToTop();
  el.addEventListener('war-scroll-to-top', (event) => event.preventDefault());
  expect((await el.scrollToTop()).status).toBe('canceled');
  expect((await running).status).toBe('completed');
});

test('BACK-A02-F11 before mount and after removal the promise still settles', async () => {
  fakeWindow(500);
  const detached = new WarBackToTop();
  expect(await detached.scrollToTop()).toEqual({
    status: 'unavailable',
    top: 0,
    trigger: 'api',
  });
  const el = await add({ 'duration-ms': '2000' });
  const pending = el.scrollToTop();
  await wait(20);
  el.remove();
  expect((await pending).status).toBe('removed');
  expect((await el.scrollToTop()).status).toBe('unavailable');
});

test('BACK-A02-F11 a missing container is unavailable', async () => {
  const win = fakeWindow(500);
  const el = await add({ container: '#missing' });
  expect((await el.scrollToTop()).status).toBe('unavailable');
  expect(win.calls).toEqual([]);
});

test('BACK-A02-F11 show() and hide() override the scroll rules and fire events', async () => {
  fakeWindow(0);
  const el = await add();
  const log: WarBackToTopVisibilityDetail[] = [];
  el.addEventListener('war-visibility-change', (event) =>
    log.push((event as CustomEvent<WarBackToTopVisibilityDetail>).detail),
  );
  el.show();
  expect(el.shown).toBe(true);
  expect(el.getAttribute('data-state')).toBe('shown');
  el.hide();
  expect(el.shown).toBe(false);
  el.hide();
  expect(log).toEqual([
    { visible: true, reason: 'manual', position: 0 },
    { visible: false, reason: 'manual', position: 0 },
  ]);
});

test('BACK-A02-F11 show() before mount applies once connected and never moves focus', async () => {
  fakeWindow(0);
  const field = document.createElement('input');
  document.body.append(field);
  field.focus();
  const el = new WarBackToTop();
  el.show();
  document.body.append(el);
  await el.updateComplete;
  await wait();
  expect(el.shown).toBe(true);
  expect(document.activeElement).toBe(field);
});

// BACK-A02-F12 infinite scroll
test('BACK-A02-F12 fixed (default) measures the distance when the scroll starts', async () => {
  const win = fakeWindow(0);
  const el = await add({ 'scroll-direction': 'down', 'duration-ms': '100' });
  const pending = el.scrollToBottom();
  await wait(20);
  geometry(8000);
  const result = await pending;
  expect(result).toEqual({ status: 'completed', top: 3200, trigger: 'api' });
  expect(win.calls[win.calls.length - 1]?.top).toBe(3200);
});

test('BACK-A02-F12 follow re-measures while content grows, finishes once and does not cancel', async () => {
  const win = fakeWindow(0);
  const el = await add({
    'scroll-direction': 'down',
    'duration-ms': '120',
    'dynamic-height': 'follow',
  });
  const done = ends(el);
  const pending = el.scrollToBottom();
  await wait(20);
  geometry(5000);
  await wait(20);
  geometry(8000);
  const result = await pending;
  expect(result).toEqual({ status: 'completed', top: 7200, trigger: 'api' });
  expect(done).toHaveLength(1);
  const end = win.calls[win.calls.length - 1];
  expect(end?.top).toBe(7200);
});

test('BACK-A02-F12 follow without a duration uses a short default animation; invalid values mean fixed', async () => {
  fakeWindow(0);
  const follow = await add({
    'scroll-direction': 'down',
    'dynamic-height': 'follow',
  });
  const log = starts(follow);
  follow.scrollToBottom().catch(() => undefined);
  await wait(10);
  expect(log[0]?.durationMs).toBe(400);
  follow.remove();
  const bad = await add({ 'dynamic-height': 'always' });
  expect(bad.dynamicHeight).toBe('fixed');
});
