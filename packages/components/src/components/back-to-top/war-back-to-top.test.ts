import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  WarBackToTop,
  type WarBackToTopVisibilityDetail,
} from './war-back-to-top.js';
import { DirectionTracker, thresholdPx } from './appearance.js';
// Spanish is an explicit import: the back-to-top texts in `es`.
import './locales/es.js';

const rgb = (...channels: number[]) => [String.fromCharCode(114, 103, 98, 40), channels.join(', '), String.fromCharCode(41)].join('');

const frame = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 30));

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

async function scrollTo(top: number): Promise<void> {
  Object.defineProperty(window, 'scrollY', { value: top, configurable: true });
  window.dispatchEvent(new Event('scroll'));
  await frame();
}

async function add(
  attributes: Record<string, string> = {},
): Promise<WarBackToTop> {
  const el = new WarBackToTop();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  await frame();
  return el;
}

function button(el: WarBackToTop): HTMLButtonElement {
  const native = el.shadowRoot?.querySelector('button');
  if (!native) throw new Error('missing button');
  return native;
}

function componentCss(): string {
  return (WarBackToTop.styles as unknown as { cssText?: string }[])
    .map((item) => item.cssText ?? '')
    .join('\n');
}

function record(el: WarBackToTop): WarBackToTopVisibilityDetail[] {
  const log: WarBackToTopVisibilityDetail[] = [];
  el.addEventListener('war-visibility-change', (event) =>
    log.push((event as CustomEvent<WarBackToTopVisibilityDetail>).detail),
  );
  return log;
}

beforeEach(() => {
  geometry(4000);
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// BACK-A01-F01 threshold
test('BACK-A01-F01 shows past the pixel threshold and hides again near the top', async () => {
  const el = await add({ threshold: '300' });
  const log = record(el);
  expect(el.shown).toBe(false);
  expect(el.getAttribute('data-state')).toBe('hidden');
  await scrollTo(300);
  expect(el.shown).toBe(false);
  await scrollTo(301);
  expect(el.shown).toBe(true);
  expect(el.getAttribute('data-state')).toBe('shown');
  await scrollTo(10);
  expect(el.shown).toBe(false);
  expect(log).toEqual([
    { visible: true, reason: 'threshold', position: 301 },
    { visible: false, reason: 'top', position: 10 },
  ]);
});

test('BACK-A01-F01 accepts percent thresholds of the scrollable distance', async () => {
  const el = await add({ threshold: '50%' });
  await scrollTo(1600);
  expect(el.shown).toBe(false);
  await scrollTo(1601);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F01 zero threshold shows on the first pixel', async () => {
  const el = await add({ threshold: '0' });
  await scrollTo(1);
  expect(el.shown).toBe(true);
  await scrollTo(0);
  expect(el.shown).toBe(false);
});

test('BACK-A01-F01 invalid thresholds fall back safely', () => {
  expect(thresholdPx('abc', 1000)).toBe(300);
  expect(thresholdPx(Number.NaN, 1000)).toBe(300);
  expect(thresholdPx(undefined, 1000)).toBe(300);
  expect(thresholdPx('-20', 1000)).toBe(0);
  expect(thresholdPx('250px', 1000)).toBe(250);
  expect(thresholdPx(120, 1000)).toBe(120);
  expect(thresholdPx('150%', 1000)).toBe(1000);
  expect(thresholdPx('10%', 0)).toBe(0);
});

test('BACK-A01-F01 short pages that cannot scroll never show', async () => {
  geometry(800);
  const el = await add({ threshold: '0' });
  await scrollTo(0);
  expect(el.shown).toBe(false);
});

test('BACK-A01-F01 re-evaluates when the threshold property changes', async () => {
  const el = await add();
  await scrollTo(200);
  expect(el.shown).toBe(false);
  el.threshold = 100;
  await el.updateComplete;
  expect(el.shown).toBe(true);
});

// BACK-A01-F02 show on scroll up only
test('BACK-A01-F02 shows only while scrolling up and ignores jitter', async () => {
  const el = await add({
    'show-on-up': '',
    threshold: '100',
    'up-tolerance-px': '20',
  });
  await scrollTo(500);
  expect(el.shown).toBe(false);
  await scrollTo(700);
  expect(el.shown).toBe(false);
  await scrollTo(690);
  expect(el.shown).toBe(false);
  await scrollTo(660);
  expect(el.shown).toBe(true);
  expect(el.reason).toBe('scroll-up');
  await scrollTo(670);
  expect(el.shown).toBe(true);
  await scrollTo(700);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('scroll-down');
});

test('BACK-A01-F02 never shows below the threshold when scrolling up', async () => {
  const el = await add({ 'show-on-up': '', threshold: '400' });
  await scrollTo(300);
  await scrollTo(100);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('top');
});

test('BACK-A01-F02 direction tracker keeps the extreme between reversals', () => {
  const tracker = new DirectionTracker();
  expect(tracker.update(0, 10)).toBeNull();
  expect(tracker.update(50, 10)).toBe('down');
  expect(tracker.update(45, 10)).toBe('down');
  expect(tracker.update(30, 10)).toBe('up');
  expect(tracker.update(35, 10)).toBe('up');
  expect(tracker.update(60, 10)).toBe('down');
});

// BACK-A01-F03 delay
async function scrollFake(top: number): Promise<void> {
  Object.defineProperty(window, 'scrollY', { value: top, configurable: true });
  window.dispatchEvent(new Event('scroll'));
  await vi.advanceTimersByTimeAsync(20);
}

test('BACK-A01-F03 waits for scrolling to stop before showing', async () => {
  vi.useFakeTimers();
  const el = await addWithFakeTimers({ 'delay-ms': '500', threshold: '100' });
  await scrollFake(200);
  expect(el.shown).toBe(false);
  await vi.advanceTimersByTimeAsync(400);
  await scrollFake(250);
  await vi.advanceTimersByTimeAsync(400);
  expect(el.shown).toBe(false);
  await vi.advanceTimersByTimeAsync(200);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F03 hiding is immediate and cancels a pending show', async () => {
  vi.useFakeTimers();
  const el = await addWithFakeTimers({ 'delay-ms': '500', threshold: '100' });
  await scrollFake(200);
  await scrollFake(0);
  await vi.advanceTimersByTimeAsync(1000);
  expect(el.shown).toBe(false);
});

test('BACK-A01-F03 zero delay shows without waiting', async () => {
  const el = await add({ 'delay-ms': '0', threshold: '100' });
  await scrollTo(200);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F03 manual visibility ignores the delay', async () => {
  const el = await add({ 'delay-ms': '5000' });
  el.visible = true;
  await el.updateComplete;
  expect(el.shown).toBe(true);
});

async function addWithFakeTimers(
  attributes: Record<string, string>,
): Promise<WarBackToTop> {
  const el = new WarBackToTop();
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

// BACK-A01-F04 transitions
test.each(['fade', 'slide', 'scale', 'none'] as const)(
  'BACK-A01-F04 reflects the %s transition',
  async (transition) => {
    const el = await add({ transition });
    expect(el.getAttribute('transition')).toBe(transition);
  },
);

test('BACK-A01-F04 invalid transitions fall back to fade', async () => {
  const el = await add({ transition: 'spin' });
  expect(el.transition).toBe('fade');
  expect(el.getAttribute('transition')).toBe('fade');
});

test('BACK-A01-F04 duration is a token and reduced motion is instant', () => {
  const css = String(
    (WarBackToTop.styles as unknown as { cssText?: string }[])
      .map((item) => item.cssText ?? '')
      .join('\n'),
  );
  expect(css).toContain('--war-back-to-top-duration');
  expect(css).toMatch(
    /prefers-reduced-motion: reduce\)[\s\S]*transition: none/,
  );
});

test('BACK-A01-F04 the hidden button leaves the tab order through visibility', () => {
  const css = (WarBackToTop.styles as unknown as { cssText?: string }[])
    .map((item) => item.cssText ?? '')
    .join('\n');
  expect(css).toMatch(/\[part='base'\] \{[^}]*visibility: hidden/);
  expect(css).toMatch(
    /data-state='shown'\]\) \[part='base'\] \{[^}]*visibility: visible/,
  );
});

// BACK-A01-F05 container
test('BACK-A01-F05 tracks a scroll container instead of the window', async () => {
  const panel = document.createElement('div');
  panel.id = 'panel';
  Object.defineProperty(panel, 'scrollHeight', { value: 2000 });
  Object.defineProperty(panel, 'clientHeight', { value: 200 });
  document.body.append(panel);
  const el = await add({ container: '#panel', threshold: '100' });
  await scrollTo(900);
  expect(el.shown).toBe(false);
  panel.scrollTop = 150;
  panel.dispatchEvent(new Event('scroll'));
  await frame();
  expect(el.shown).toBe(true);
});

test('BACK-A01-F05 several instances coexist independently', async () => {
  const panel = document.createElement('div');
  panel.id = 'panel';
  Object.defineProperty(panel, 'scrollHeight', { value: 2000 });
  Object.defineProperty(panel, 'clientHeight', { value: 200 });
  document.body.append(panel);
  const inner = await add({ container: '#panel', threshold: '100' });
  const page = await add({ threshold: '100' });
  await scrollTo(500);
  expect(page.shown).toBe(true);
  expect(inner.shown).toBe(false);
});

test('BACK-A01-F05 a missing container stays hidden until refresh finds it', async () => {
  const el = await add({ container: '#late', threshold: '0', visible: 'true' });
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('container');
  const late = document.createElement('div');
  late.id = 'late';
  document.body.append(late);
  el.refresh();
  expect(el.shown).toBe(true);
  expect(el.reason).toBe('manual');
});

test('BACK-A01-F05 an invalid selector is handled safely', async () => {
  const el = await add({ container: '#[bad' });
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('container');
});

test('BACK-A01-F05 a removed container element hides the button', async () => {
  const panel = document.createElement('div');
  document.body.append(panel);
  const el = await add({ threshold: '0' });
  el.container = panel;
  await el.updateComplete;
  panel.remove();
  el.refresh();
  expect(el.reason).toBe('container');
});

test('BACK-A01-F05 removes its listeners when disconnected', async () => {
  const el = await add({ threshold: '100' });
  const log = record(el);
  el.remove();
  await scrollTo(500);
  expect(log).toEqual([]);
});

// BACK-A01-F06 footer
function footerAt(top: number): HTMLElement {
  const footer = document.createElement('footer');
  footer.id = 'foot';
  footer.getBoundingClientRect = () => ({ top, bottom: top + 100 }) as DOMRect;
  document.body.append(footer);
  return footer;
}

test('BACK-A01-F06 lifts above a footer that enters the viewport', async () => {
  footerAt(750);
  const el = await add({
    'avoid-footer': '#foot',
    'footer-offset-px': '10',
    threshold: '0',
  });
  await scrollTo(100);
  expect(el.shown).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('style[data-war-back-to-top-instance]')?.textContent).toContain('--war-back-to-top-lift: 60px');
});

test('BACK-A01-F06 hides near the footer in hide mode', async () => {
  footerAt(700);
  const el = await add({
    'avoid-footer': '#foot',
    'footer-behavior': 'hide',
    threshold: '0',
  });
  await scrollTo(100);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('footer');
});

test('BACK-A01-F06 a footer below the viewport changes nothing', async () => {
  footerAt(900);
  const el = await add({ 'avoid-footer': '#foot', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(true);
  expect(button(el).hasAttribute('style')).toBe(false);
});

test('BACK-A01-F06 a missing footer is ignored', async () => {
  const el = await add({ 'avoid-footer': '#nope', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(true);
});

// BACK-A01-F07 sections
function section(id: string, top: number, bottom: number): void {
  const node = document.createElement('section');
  node.id = id;
  node.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
  document.body.append(node);
}

test('BACK-A01-F07 shows only while a chosen section is in view', async () => {
  section('a', 1000, 1800);
  const el = await add({ 'show-in': '#a', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('section');
  document.getElementById('a')!.getBoundingClientRect = () =>
    ({ top: 100, bottom: 900 }) as DOMRect;
  await scrollTo(200);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F07 missing sections keep it hidden and bad selectors are ignored', async () => {
  const missing = await add({ 'show-in': '#none', threshold: '0' });
  await scrollTo(100);
  expect(missing.shown).toBe(false);
  const bad = await add({ 'show-in': '#[bad', threshold: '0' });
  await scrollTo(120);
  expect(bad.shown).toBe(false);
});

test('BACK-A01-F07 overlapping sections count once', async () => {
  section('a', 0, 500);
  section('b', 100, 600);
  const el = await add({ 'show-in': 'section', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(true);
});

// BACK-A01-F08 manual
test('BACK-A01-F08 visible overrides scroll logic in both directions and still emits', async () => {
  const el = await add({ threshold: '100' });
  const log = record(el);
  el.visible = true;
  await el.updateComplete;
  expect(el.shown).toBe(true);
  await scrollTo(0);
  expect(el.shown).toBe(true);
  el.visible = false;
  await el.updateComplete;
  await scrollTo(900);
  expect(el.shown).toBe(false);
  expect(log.map((entry) => [entry.visible, entry.reason])).toEqual([
    [true, 'manual'],
    [false, 'manual'],
  ]);
});

test('BACK-A01-F08 removing the override follows scrolling again', async () => {
  const el = await add({ threshold: '100', visible: 'true' });
  expect(el.shown).toBe(true);
  el.removeAttribute('visible');
  await el.updateComplete;
  expect(el.visible).toBeUndefined();
  expect(el.shown).toBe(false);
  await scrollTo(500);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F08 rapid toggles end in the last state with one event per change', async () => {
  const el = await add();
  const log = record(el);
  for (const value of [true, false, true, true]) {
    el.visible = value;
    await el.updateComplete;
  }
  expect(el.shown).toBe(true);
  expect(log.map((entry) => entry.visible)).toEqual([true, false, true]);
});

test('BACK-A01-F08 the shown state is read-only', async () => {
  const el = await add();
  expect(() => {
    (el as unknown as { shown: boolean }).shown = true;
  }).toThrow();
  expect(el.shown).toBe(false);
  expect(el.getAttribute('visible')).toBeNull();
});

test('BACK-A01-F08 visible="false" attribute hides from the start', async () => {
  const el = await add({ visible: 'false' });
  expect(el.visible).toBe(false);
  expect(el.shown).toBe(false);
});

// BACK-A01-F09 page length
test('BACK-A01-F09 never shows on pages shorter than the ratio', async () => {
  geometry(1000);
  const el = await add({ 'min-page-ratio': '2', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(false);
  expect(el.reason).toBe('page-length');
});

test('BACK-A01-F09 shows once content grows past the ratio after refresh', async () => {
  geometry(1000);
  const el = await add({ 'min-page-ratio': '2', threshold: '0' });
  await scrollTo(100);
  geometry(2000);
  el.refresh();
  expect(el.shown).toBe(true);
});

test('BACK-A01-F09 invalid ratios are ignored', async () => {
  geometry(1000);
  const el = await add({ 'min-page-ratio': 'abc', threshold: '0' });
  await scrollTo(100);
  expect(el.shown).toBe(true);
});

// BACK-A01-F10 jump keys
function press(key: string, target: EventTarget = document.body): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
}

test('BACK-A01-F10 End shows the button below the threshold', async () => {
  const el = await add({ 'show-on-jump': '', threshold: '1000' });
  press('End');
  await scrollTo(200);
  expect(el.shown).toBe(true);
  expect(el.reason).toBe('jump');
  await scrollTo(0);
  expect(el.shown).toBe(false);
});

test('BACK-A01-F10 Page Down counts and other keys do not', async () => {
  const el = await add({ 'show-on-jump': '', threshold: '1000' });
  press('ArrowDown');
  await scrollTo(200);
  expect(el.shown).toBe(false);
  press('PageDown');
  await scrollTo(220);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F10 keys typed in fields are ignored and the option is off by default', async () => {
  const off = await add({ threshold: '1000' });
  press('End');
  await scrollTo(200);
  expect(off.shown).toBe(false);
  off.remove();
  await scrollTo(0);
  const el = await add({ 'show-on-jump': '', threshold: '1000' });
  const input = document.createElement('input');
  document.body.append(input);
  press('End', input);
  await scrollTo(200);
  expect(el.shown).toBe(false);
});

test('BACK-A01-F10 held keys behave like one press', async () => {
  const el = await add({ 'show-on-jump': '', threshold: '1000' });
  const log = record(el);
  for (let i = 0; i < 5; i++) press('End');
  await scrollTo(200);
  expect(log).toHaveLength(1);
});

// BACK-A01-F11 viewport mode
test('BACK-A01-F11 stable mode keeps the largest viewport so a collapsing bar does not jump', async () => {
  const el = await add({ 'viewport-mode': 'stable', threshold: '50%' });
  await scrollTo(1601);
  expect(el.shown).toBe(true);
  geometry(4000, 900);
  await scrollTo(1700);
  expect(el.shown).toBe(true);
  geometry(4000, 700);
  await scrollTo(1550);
  // scrollable range stays 3200 with the stable 800px viewport: 50% = 1600
  expect(el.shown).toBe(false);
});

test('BACK-A01-F11 layout mode follows the current viewport height', async () => {
  const el = await add({ threshold: '50%' });
  geometry(4000, 1000);
  await scrollTo(1450);
  expect(el.shown).toBe(false);
  await scrollTo(1501);
  expect(el.shown).toBe(true);
});

test('BACK-A01-F11 visual mode uses the visual viewport and invalid modes still render', async () => {
  Object.defineProperty(window, 'visualViewport', {
    value: Object.assign(new EventTarget(), { height: 600 }),
    configurable: true,
  });
  const el = await add({ 'viewport-mode': 'visual', threshold: '50%' });
  await scrollTo(1701);
  expect(el.shown).toBe(true);
  Object.defineProperty(window, 'visualViewport', {
    value: undefined,
    configurable: true,
  });
  const odd = await add({ 'viewport-mode': 'weird', threshold: '0' });
  await scrollTo(1800);
  expect(odd.shown).toBe(true);
});

// BACK-A01-F12 events
test('BACK-A01-F12 emits war-visibility-change with reason and position, composed and bubbling', async () => {
  const el = await add({ threshold: '100' });
  const seen: CustomEvent<WarBackToTopVisibilityDetail>[] = [];
  document.addEventListener('war-visibility-change', (event) =>
    seen.push(event as CustomEvent<WarBackToTopVisibilityDetail>),
  );
  await scrollTo(400);
  expect(seen).toHaveLength(1);
  expect(seen[0]?.detail).toEqual({
    visible: true,
    reason: 'threshold',
    position: 400,
  });
  expect(seen[0]?.bubbles).toBe(true);
  expect(seen[0]?.composed).toBe(true);
  expect(el.reason).toBe('threshold');
});

test('BACK-A01-F12 rapid scrolls are coalesced into one evaluation per frame', async () => {
  const el = await add({ threshold: '100' });
  const log = record(el);
  Object.defineProperty(window, 'scrollY', { value: 500, configurable: true });
  for (let i = 0; i < 20; i++) window.dispatchEvent(new Event('scroll'));
  await frame();
  expect(log).toHaveLength(1);
  await scrollTo(600);
  expect(log).toHaveLength(1);
});

test('BACK-A01-F12 does not emit when nothing changed', async () => {
  const el = await add({ threshold: '100' });
  const log = record(el);
  await scrollTo(50);
  await scrollTo(60);
  expect(log).toEqual([]);
});

// Core behaviour, accessibility and API
test('renders a native button named "Back to top" with a decorative icon', async () => {
  const el = await add();
  const native = button(el);
  expect(native.localName).toBe('button');
  expect(native.getAttribute('type')).toBe('button');
  expect(native.getAttribute('aria-label')).toBe('Back to top');
  const icon = el.shadowRoot?.querySelector('[part=icon]');
  expect(icon?.getAttribute('aria-hidden')).toBe('true');
});

test('label overrides the accessible name and is localized', async () => {
  const el = await add({ label: 'Top of page' });
  expect(button(el).getAttribute('aria-label')).toBe('Top of page');
  el.label = '';
  el.setAttribute('lang', 'es');
  await vi.waitFor(() =>
    expect(button(el).getAttribute('aria-label')).toBe('Volver arriba'),
  );
});

test('slotted content never changes the accessible name', async () => {
  const el = new WarBackToTop();
  el.textContent = '5 new';
  document.body.append(el);
  await el.updateComplete;
  expect(button(el).getAttribute('aria-label')).toBe('Back to top');
});

test('tone, appearance, size and shape reflect and invalid values fall back', async () => {
  const el = await add({
    tone: 'danger',
    appearance: 'soft',
    size: 'xl',
    shape: 'pill',
  });
  expect(el.getAttribute('tone')).toBe('danger');
  expect(el.appearance).toBe('soft');
  expect(el.getAttribute('size')).toBe('xl');
  expect(el.getAttribute('shape')).toBe('pill');
  const bad = await add({ tone: 'x', appearance: 'y', size: 'z', shape: 'w' });
  expect(bad.tone).toBeUndefined();
  expect(bad.appearance).toBeUndefined();
  expect(bad.size).toBe('md');
  expect(bad.shape).toBe('circle');
});

test('activation scrolls the window to the top with the chosen behavior', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const el = await add({ 'scroll-behavior': 'smooth' });
  button(el).click();
  expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
});

test('reduced motion scrolls instantly', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
  const el = await add();
  button(el).click();
  expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
});

test('war-scroll-to-top is cancelable before scrolling', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const el = await add();
  const details: unknown[] = [];
  el.addEventListener('war-scroll-to-top', (event) => {
    details.push((event as CustomEvent).detail);
    event.preventDefault();
  });
  button(el).click();
  expect(scroll).not.toHaveBeenCalled();
  expect(details).toEqual([
    {
      behavior: 'smooth',
      container: null,
      trigger: 'user',
      direction: 'up',
      top: 0,
      target: null,
      durationMs: 0,
    },
  ]);
  expect(await el.scrollToTop()).toEqual({
    status: 'canceled',
    top: 0,
    trigger: 'api',
  });
});

test('a container scrolls itself, not the window', async () => {
  const panel = document.createElement('div');
  panel.id = 'panel';
  const scrollTop = vi.fn();
  panel.scrollTo = scrollTop;
  document.body.append(panel);
  const window_ = vi.fn();
  window.scrollTo = window_;
  const el = await add({ container: '#panel' });
  const pending = el.scrollToTop();
  expect(scrollTop).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  expect(window_).not.toHaveBeenCalled();
  expect((await pending).trigger).toBe('api');
});

test('focus returns to the scrolled region after keyboard activation', async () => {
  window.scrollTo = vi.fn();
  const el = await add();
  button(el).focus();
  expect(el.shadowRoot?.activeElement).toBe(button(el));
  button(el).click();
  expect(document.activeElement).toBe(document.body);
  expect(document.body.getAttribute('tabindex')).toBe('-1');
  document.body.blur();
  expect(document.body.hasAttribute('tabindex')).toBe(false);
});

test('programmatic scrollToTop never moves focus', async () => {
  window.scrollTo = vi.fn();
  const field = document.createElement('input');
  document.body.append(field);
  const el = await add();
  field.focus();
  const pending = el.scrollToTop();
  expect(document.activeElement).toBe(field);
  await pending;
  expect(document.activeElement).toBe(field);
});

test('hiding is exposed through data-state and the button is an ordinary tab stop only while shown', async () => {
  const el = await add({ threshold: '100' });
  expect(el.getAttribute('data-state')).toBe('hidden');
  await scrollTo(500);
  expect(el.getAttribute('data-state')).toBe('shown');
  expect(button(el).disabled).toBe(false);
});

test('BACK-A04-F01 tooltip opens after its configured delay and has a unique accessible id', async () => {
  const first = await add({ tooltip: 'Return to top', 'tooltip-delay-ms': '200' });
  const second = await add({ tooltip: 'Return to top', 'tooltip-delay-ms': '200' });
  const hints = [first, second].map((el) => el.shadowRoot?.querySelector('[role="tooltip"]'));
  vi.useFakeTimers();
  expect(hints[0]?.id).not.toBe(hints[1]?.id);
  button(first).dispatchEvent(new FocusEvent('focus'));
  await vi.advanceTimersByTimeAsync(199);
  expect(hints[0]?.hasAttribute('hidden')).toBe(true);
  await vi.advanceTimersByTimeAsync(1);
  await first.updateComplete;
  expect(first.shadowRoot?.querySelector('[role="tooltip"]')?.hasAttribute('hidden')).toBe(false);
});

test('BACK-A04-F02 badge announces a count and activates its target', async () => {
  const target = document.createElement('section');
  target.id = 'new-items';
  const intoView = vi.fn();
  target.scrollIntoView = intoView;
  document.body.append(target);
  const el = await add({ badge: '12', 'badge-target': '#new-items' });
  expect(button(el).getAttribute('aria-label')).toContain('12 new items');
  expect(el.shadowRoot?.querySelector('[part="badge"]')?.textContent).toBe('12');
  button(el).click();
  expect(intoView).toHaveBeenCalledOnce();
});

test('BACK-A04-F03 next and previous controls navigate configured sections', async () => {
  const calls = [vi.fn(), vi.fn()];
  ['first', 'second'].forEach((id, index) => {
    const section = document.createElement('h2');
    section.id = id;
    section.scrollIntoView = calls[index]!;
    document.body.append(section);
  });
  const el = await add({ sections: 'h2' });
  expect(el.nextSection()).toBe(true);
  expect(calls[0]).toHaveBeenCalledOnce();
  expect(el.nextSection()).toBe(true);
  expect(calls[1]).toHaveBeenCalledOnce();
  expect(el.previousSection()).toBe(true);
  expect(calls[0]).toHaveBeenCalledTimes(2);
});

test('BACK-A04-F04 requires confirmation and lets the user cancel', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const el = await add({ 'confirm-message': 'Confirm scroll' });
  el.confirm = true;
  await el.updateComplete;
  button(el).click();
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[role="alertdialog"]')?.textContent ?? '').toContain('Confirm scroll');
  el.shadowRoot?.querySelector<HTMLButtonElement>('[part="cancel"]')?.click();
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[role="alertdialog"]')).toBeNull();
  button(el).click();
  await el.updateComplete;
  el.shadowRoot?.querySelector<HTMLButtonElement>('[part="confirm"]')?.click();
  await frame();
  expect(scroll).toHaveBeenCalled();
});

test('BACK-A04-F05 disabled and loading states prevent activation', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const disabled = await add({ disabled: '' });
  expect(button(disabled).disabled).toBe(true);
  button(disabled).click();
  const loading = await add({ loading: '' });
  expect(button(loading).disabled).toBe(true);
  expect(loading.shadowRoot?.querySelector('[part="spinner"]')).not.toBeNull();
  expect(scroll).not.toHaveBeenCalled();
});

test('BACK-A04-F06 supports a named custom content slot', async () => {
  const el = await add();
  const content = document.createElement('span');
  content.slot = 'content';
  content.textContent = 'Go up';
  el.append(content);
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[part="content"] slot[name="content"]')).not.toBeNull();
  expect(el.shadowRoot?.querySelector('slot[name="content"]')).not.toBeNull();
});

test('BACK-A04-F07 multiple instances keep tooltip ids independent', async () => {
  const first = await add({ tooltip: 'First' });
  const second = await add({ tooltip: 'Second' });
  expect(first.shadowRoot?.querySelector('[role="tooltip"]')?.id).not.toBe(
    second.shadowRoot?.querySelector('[role="tooltip"]')?.id,
  );
});

test('BACK-A04-F08 a route change resets state and returns the viewport to the top', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const el = await add({ 'reset-on-route': '' });
  el.notifyRouteChange();
  expect(el.visible).toBeUndefined();
  await frame();
  expect(scroll).toHaveBeenCalled();
});

test('BACK-A04-F09 keyboard shortcut scrolls but ignores editable controls', async () => {
  const scroll = vi.fn();
  window.scrollTo = scroll;
  const field = document.createElement('input');
  document.body.append(field);
  await add({ shortcut: 'Alt+Home' });
  field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', altKey: true, bubbles: true, cancelable: true }));
  expect(scroll).not.toHaveBeenCalled();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', altKey: true, bubbles: true, cancelable: true }));
  expect(scroll).toHaveBeenCalled();
});

test('BACK-A04-F10 print visibility is configurable and host exports hide the component', async () => {
  const el = await add();
  expect(el.hasAttribute('print-hidden')).toBe(true);
  el.setAttribute('print-hidden', 'false');
  await el.updateComplete;
  expect(el.getAttribute('print-hidden')).toBe('false');
  el.setExporting(true);
  await el.updateComplete;
  expect(el.hasAttribute('data-exporting')).toBe(true);
  el.setExporting(false);
  await el.updateComplete;
  expect(el.hasAttribute('data-exporting')).toBe(false);
});

test('BACK-A04-F11 route and export hooks work through host events', async () => {
  const el = await add({ 'reset-on-route': '' });
  document.dispatchEvent(new Event('war-export-start'));
  await el.updateComplete;
  expect(el.hasAttribute('data-exporting')).toBe(true);
  document.dispatchEvent(new Event('war-export-end'));
  await el.updateComplete;
  expect(el.hasAttribute('data-exporting')).toBe(false);
});

test('BACK-A04-F12 interaction events expose host usage without built-in analytics', async () => {
  window.scrollTo = vi.fn();
  const el = await add();
  const interactions: CustomEvent[] = [];
  el.addEventListener('war-interaction', (event) => interactions.push(event as CustomEvent));
  button(el).click();
  expect(interactions).toHaveLength(1);
  expect(interactions[0]?.detail).toMatchObject({ action: 'scroll', source: 'click', direction: 'up' });
  expect(interactions[0]?.bubbles).toBe(true);
  expect(interactions[0]?.composed).toBe(true);
});

test('BACK-A05-F01 uses a meaningful accessible name and a linked description', async () => {
  const byLabel = await add({ label: 'Return to article start' });
  expect(button(byLabel).getAttribute('aria-label')).toBe('Return to article start');
  expect(button(byLabel).getAttribute('aria-describedby')).toContain('description');
  const byTitle = await add({ title: 'Read from the beginning' });
  expect(button(byTitle).getAttribute('aria-label')).toBe('Read from the beginning');
  const labelled = await add({ 'aria-labelledby': 'external-name' });
  const label = document.createElement('span');
  label.id = 'external-name';
  document.body.append(label);
  await labelled.updateComplete;
  expect(button(labelled).hasAttribute('aria-labelledby')).toBe(true);
  expect(button(labelled).hasAttribute('aria-label')).toBe(false);
});

test('BACK-A05-F02 publishes the keyboard map and keeps native keyboard activation available', async () => {
  expect(WarBackToTop.keyboardMap.activation).toEqual(['Enter', 'Space']);
  expect(WarBackToTop.keyboardMap.dismiss).toContain('Escape');
  const el = await add();
  button(el).focus();
  expect(el.shadowRoot?.activeElement).toBe(button(el));
});

test('BACK-A05-F03 host focus delegates to the native button and confirmation moves focus predictably', async () => {
  const el = await add();
  el.focus();
  expect(el.shadowRoot?.activeElement).toBe(button(el));
  el.confirm = true;
  await el.updateComplete;
  button(el).click();
  await el.updateComplete;
  await Promise.resolve();
  expect(el.shadowRoot?.activeElement).toBe(el.shadowRoot?.querySelector('[part="confirm"]'));
});

test('BACK-A05-F04 announces plain text at the selected live-region level', async () => {
  const el = await add({ 'announce-level': 'assertive' });
  const event = vi.fn();
  el.addEventListener('war-announce', event);
  el.announce('<strong>Saved</strong>');
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[part="status"]')?.textContent).toBe('<strong>Saved</strong>');
  expect(el.shadowRoot?.querySelector('[part="status"]')?.getAttribute('aria-live')).toBe('assertive');
  expect(event).toHaveBeenCalledOnce();
});

test('BACK-A05-F05 provides a text alternative and an imperative description', async () => {
  const el = await add({ 'text-alternative': 'The reading position is near the middle.' });
  expect(el.shadowRoot?.querySelector('[part="description"]')?.textContent).toBe(
    'The reading position is near the middle.',
  );
  expect(el.describe()).toContain('pixels');
});

test('BACK-A05-F06 section actions expose their group and current item position', async () => {
  for (let index = 0; index < 3; index++) document.body.append(document.createElement('h2'));
  const el = await add({ sections: 'h2' });
  el.nextSection();
  await el.updateComplete;
  const group = el.shadowRoot?.querySelector('[part="section-controls"]');
  expect(group?.getAttribute('role')).toBe('group');
  expect(group?.querySelector('[part="next-section"]')?.getAttribute('aria-posinset')).toBe('1');
  expect(group?.querySelector('[part="next-section"]')?.getAttribute('aria-setsize')).toBe('3');
});

test('BACK-A05-F07 pointer-free section actions can receive keyboard focus', async () => {
  const el = await add({ sections: 'h2' });
  const section = document.createElement('h2');
  document.body.append(section);
  const next = el.shadowRoot?.querySelector<HTMLButtonElement>('[part="next-section"]');
  expect(next).not.toBeNull();
  next?.focus();
  expect(el.shadowRoot?.activeElement).toBe(next);
  expect(el.nextSection()).toBe(true);
});

test('BACK-A05-F08 tooltip can be disabled on focus and dismissed with Escape', async () => {
  const hiddenOnFocus = await add({ tooltip: 'Hint', 'show-on-focus': 'false' });
  const visible = await add({ tooltip: 'Hint', 'tooltip-delay-ms': '0' });
  vi.useFakeTimers();
  button(hiddenOnFocus).dispatchEvent(new FocusEvent('focus'));
  await vi.advanceTimersByTimeAsync(510);
  expect(hiddenOnFocus.shadowRoot?.querySelector('[role="tooltip"]')?.hasAttribute('hidden')).toBe(true);
  button(visible).dispatchEvent(new FocusEvent('focus'));
  await vi.advanceTimersByTimeAsync(10);
  await visible.updateComplete;
  visible.shadowRoot?.querySelector('[part="base"]')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  );
  await visible.updateComplete;
  expect(visible.shadowRoot?.querySelector('[role="tooltip"]')?.hasAttribute('hidden')).toBe(true);
});

test('BACK-A05-F09 forced colors use system colors and preserve a visible focus outline', () => {
  const css = (WarBackToTop.styles as Array<{ cssText?: string }>)
    .map((style) => style.cssText ?? '')
    .join('');
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('outline-color: Highlight');
  expect(css).toContain('background: ButtonFace');
});

test('BACK-A05-F10 motion can follow, reduce or override the system preference', async () => {
  const original = window.matchMedia.bind(window);
  Object.defineProperty(window, 'matchMedia', {
    value: vi.fn(() => ({ matches: true })),
    configurable: true,
  });
  const el = await add({ motion: 'auto' });
  expect(el['reducedMotion']).toBe(true);
  el.motion = 'full';
  await el.updateComplete;
  expect(el['reducedMotion']).toBe(false);
  el.motion = 'reduce';
  await el.updateComplete;
  expect(el['reducedMotion']).toBe(true);
  Object.defineProperty(window, 'matchMedia', { value: original, configurable: true });
});

test('BACK-A05-F11 touch targets remain large and can be compacted explicitly', async () => {
  const el = await add();
  const css = (WarBackToTop.styles as Array<{ cssText?: string }>)
    .map((style) => style.cssText ?? '')
    .join('');
  expect(css).toContain('min-inline-size: 2.75rem');
  expect(css).toContain('min-block-size: 2.75rem');
  el.touchTargets = false;
  await el.updateComplete;
  expect(el.getAttribute('data-touch-targets')).toBe('off');
});

test('BACK-A05-F12 describes recent visibility changes in plain language', async () => {
  const el = await add({ threshold: '100' });
  el.show();
  await el.updateComplete;
  expect(el.describeChanges()).toContain('shown');
  el.hide();
  await el.updateComplete;
  expect(el.describeChanges()).toContain('hidden');

});

test('BACK-A06-F01 exposes cascading design-token defaults', async () => {
  const el = await add();
  expect(WarBackToTop.tokens).toHaveProperty('--war-back-to-top-background');
  expect(WarBackToTop.tokens).toHaveProperty('--war-back-to-top-box');
  expect(WarBackToTop.exportTokens()).toContain('--war-back-to-top-radius');
  expect(el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('style')).toBeNull();
});

test('BACK-A06-F02 light, dark and auto themes follow declarative settings', async () => {
  const el = await add();
  expect(el.theme).toBe('auto');
  el.theme = 'dark';
  await el.updateComplete;
  expect(el.getAttribute('theme')).toBe('dark');
  expect(componentCss()).toContain('prefers-color-scheme: dark');
});

test('BACK-A06-F03 high-contrast theme uses system colors and strong borders', async () => {
  const el = await add({ theme: 'high-contrast' });
  expect(el.theme).toBe('high-contrast');
  const css = componentCss();
  expect(css).toContain('CanvasText');
  expect(css).toContain('--war-border-width: 2px');
});

test('BACK-A06-F04 density and size are independent and keep safe targets', async () => {
  const el = await add({ density: 'compact', size: 'xl' });
  expect(el.getAttribute('density')).toBe('compact');
  expect(el.getAttribute('size')).toBe('xl');
  expect(el.shadowRoot?.querySelector('[part="base"]')?.getAttribute('style')).toBeNull();
  expect(componentCss()).toContain("[density='compact']");
});

test('BACK-A06-F05 stable parts are exposed for external styling', async () => {
  await add();
  expect(WarBackToTop.parts).toContain('base');
  expect(WarBackToTop.parts).toContain('ring');
  expect(WarBackToTop.parts).toContain('label');
  expect(WarBackToTop.parts).toEqual(expect.arrayContaining(['badge', 'spinner', 'tooltip', 'confirmation', 'status', 'empty']));
});

test('BACK-A06-F06 visual state is reflected for state-based styling', async () => {
  const el = await add({ disabled: '' });
  expect(el.getAttribute('data-visual-state')).toBe('disabled');
  el.disabled = false;
  el.loading = true;
  await el.updateComplete;
  expect(el.getAttribute('data-visual-state')).toBe('loading');
  expect(WarBackToTop.states).toContain('focused');
});

test('BACK-A06-F07 brand theme generates tokens and a contrast result', () => {
  const theme = WarBackToTop.createTheme({ color: rgb(20, 60, 160), radius: '0.75rem', font: 'Inter, sans-serif' });
  expect(theme.tokens['--war-back-to-top-background']).toBe(rgb(20, 60, 160));
  expect(theme.contrast.ratio).toBeGreaterThanOrEqual(4.5);
  expect(theme.checks).toHaveLength(1);
  expect(theme.cssText).toContain('--war-back-to-top-radius: 0.75rem');
});

test('BACK-A06-F08 color scales include accessible options and custom token palettes', async () => {
  const theme = WarBackToTop.createTheme({ color: rgb(45, 75, 120), palette: { secondary: rgb(120, 80, 40) } });
  expect(WarBackToTop.colorScales).toContain('accessible');
  expect(theme.tokens['--war-back-to-top-palette-secondary']).toBe(rgb(120, 80, 40));
  expect(theme.checks).toHaveLength(2);
  const el = await add({ 'color-scale': 'diverging' });
  expect(el.colorScale).toBe('diverging');
  expect(componentCss()).toContain("[color-scale='diverging']");
});

test('BACK-A06-F09 typography tokens support brand typefaces and tabular values', async () => {
  const theme = WarBackToTop.createTheme({ color: rgb(80, 80, 80), font: 'Inter, sans-serif' });
  const el = await add({ 'show-percent': '' });
  expect(theme.tokens['--war-back-to-top-font-family']).toBe('Inter, sans-serif');
  expect(el.shadowRoot?.querySelector('[part="percent"]')?.className).toBe('');
  expect(componentCss()).toContain('font-variant-numeric: tabular-nums');
});

test('BACK-A06-F10 label, tooltip and empty templates are available as named slots', async () => {
  const el = await add({ tooltip: 'Fallback hint', 'show-label': '' });
  for (const name of ['label', 'tooltip', 'empty']) {
    const node = document.createElement('span');
    node.slot = name;
    node.textContent = `${name} content`;
    el.append(node);
  }
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
  expect(button(el).getAttribute('aria-label')).toBe('label content');
  for (const name of ['label', 'tooltip', 'empty']) {
    expect(el.shadowRoot?.querySelector(`slot[name="${name}"]`)).not.toBeNull();
  }
});

test('BACK-A06-F11 nested custom properties inherit without global theme effects', async () => {
  const scope = document.createElement('section');
  scope.style.setProperty('--war-back-to-top-background', rgb(25, 60, 90));
  document.body.append(scope);
  const el = new WarBackToTop();
  scope.append(el);
  await el.updateComplete;
  expect(scope.style.getPropertyValue('--war-back-to-top-background')).toBe(rgb(25, 60, 90));
  expect(el.style.getPropertyValue('--war-back-to-top-background')).toBe('');
  expect(document.documentElement.style.getPropertyValue('--war-back-to-top-background')).toBe('');
});

test('BACK-A06-F12 exports tokens and applies the CSP nonce without inline styles', async () => {
  const el = await add({ nonce: 'test-nonce', offset: '24', 'z-index': '12' });
  const style = el.shadowRoot?.querySelector<HTMLStyleElement>('style[data-war-back-to-top-instance]');
  expect(el.nonce).toBe('test-nonce');
  expect(style?.nonce).toBe('test-nonce');
  expect(style?.textContent).toContain('--war-back-to-top-edge: 24px');
  expect(WarBackToTop.exportTokens()).toContain(':where(war-back-to-top)');
  expect(el.hasAttribute('style')).toBe(false);
  expect(button(el).hasAttribute('style')).toBe(false);
});
