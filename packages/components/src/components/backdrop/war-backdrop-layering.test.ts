import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarBackdrop } from './war-backdrop.js';
import {
  add,
  part,
  prop,
  record,
  reduceMotion,
} from './backdrop-test-utils.js';
import { spotlightPath } from './backdrop-values.js';

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const covered = (el: WarBackdrop): boolean =>
  part(el, 'dim').classList.contains('covered');

async function open(el: WarBackdrop): Promise<void> {
  void el.show();
  vi.advanceTimersByTime(200);
  await el.updateComplete;
}

test('BACKD-A01-F07 stacks backdrops in opening order and dims only once by default', async () => {
  const a = await add();
  const b = await add();
  await open(a);
  await open(b);
  await Promise.all([a.updateComplete, b.updateComplete]);
  expect(prop(a, 'z-index')).toBe('calc(var(--war-z-overlay, 1200) + 0)');
  expect(prop(b, 'z-index')).toBe('calc(var(--war-z-overlay, 1200) + 1)');
  expect(covered(a)).toBe(true);
  expect(covered(b)).toBe(false);
});

test('BACKD-A01-F07 accumulate mode lets every backdrop dim', async () => {
  const a = await add({ stack: 'accumulate' });
  const b = await add({ stack: 'accumulate' });
  await open(a);
  await open(b);
  await Promise.all([a.updateComplete, b.updateComplete]);
  expect(covered(a)).toBe(false);
  expect(covered(b)).toBe(false);
  a.stack = 'nonsense';
  await a.updateComplete;
  expect(covered(a)).toBe(true);
});

test('BACKD-A01-F07 closing out of order keeps the order of the rest and the top-most dim', async () => {
  const [a, b, c] = [await add(), await add(), await add()] as [
    WarBackdrop,
    WarBackdrop,
    WarBackdrop,
  ];
  for (const el of [a, b, c]) await open(el);
  void b.hide();
  vi.advanceTimersByTime(200);
  await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
  expect(prop(a, 'z-index')).toContain('+ 0)');
  expect(prop(c, 'z-index')).toContain('+ 1)');
  expect(covered(a)).toBe(true);
  expect(covered(c)).toBe(false);
  void c.hide();
  vi.advanceTimersByTime(200);
  await a.updateComplete;
  expect(covered(a)).toBe(false);
});

test('BACKD-A01-F07 removal and rapid opens leave a consistent stack', async () => {
  const a = await add();
  const b = await add();
  await open(a);
  void b.show();
  void b.hide();
  void b.show();
  vi.advanceTimersByTime(200);
  await b.updateComplete;
  expect(prop(b, 'z-index')).toContain('+ 1)');
  b.remove();
  await a.updateComplete;
  expect(covered(a)).toBe(false);
  const c = await add();
  await open(c);
  expect(prop(c, 'z-index')).toContain('+ 1)');
});

test('BACKD-A01-F08 offers fade, scale and slide with a fallback for unknown names', async () => {
  const el = await add();
  const classes = () => part(el, 'base').classList;
  expect(classes().contains('fade')).toBe(true);
  for (const name of ['scale', 'slide', 'none']) {
    el.transition = name;
    await el.updateComplete;
    expect(classes().contains(name)).toBe(true);
  }
  el.transition = 'spin';
  await el.updateComplete;
  expect(classes().contains('fade')).toBe(true);
});

test('BACKD-A01-F08 applies the duration and a validated easing and clamps absurd values', async () => {
  const el = await add({
    duration: '350',
    easing: 'cubic-bezier(0.2, 0, 0.4, 1)',
  });
  void el.show();
  await el.updateComplete;
  expect(prop(el, '--_duration')).toBe('350ms');
  expect(prop(el, '--_easing')).toBe('cubic-bezier(0.2, 0, 0.4, 1)');
  vi.advanceTimersByTime(349);
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(1);
  expect(el.state).toBe('open');
  el.duration = 999999;
  el.easing = 'bogus';
  await el.updateComplete;
  expect(prop(el, '--_duration')).toBe('5000ms');
  expect(prop(el, '--_easing')).toBe('ease-out');
  el.duration = Number.NaN;
  await el.updateComplete;
  expect(prop(el, '--_duration')).toBe('200ms');
});

test('BACKD-A01-F08 is instant under reduced motion and with transition none', async () => {
  const el = await add();
  const log = record(el);
  el.transition = 'none';
  await expect(el.show()).resolves.toBe(true);
  expect(el.state).toBe('open');
  await expect(el.hide()).resolves.toBe(true);
  expect(el.state).toBe('hidden');
  el.transition = 'fade';
  reduceMotion();
  await expect(el.show()).resolves.toBe(true);
  expect(el.state).toBe('open');
  expect(log).toEqual([
    'show:method',
    'shown:method',
    'hide:method',
    'hidden:method',
    'show:method',
    'shown:method',
  ]);
  expect(WarBackdrop.styles.map(String).join('')).toContain(
    'prefers-reduced-motion',
  );
});

test('BACKD-A01-F08 interruptions never get stuck', async () => {
  const el = await add();
  void el.show();
  vi.advanceTimersByTime(100);
  const hiding = el.hide();
  expect(el.state).toBe('closing');
  vi.advanceTimersByTime(100);
  const reopening = el.show();
  expect(el.state).toBe('opening');
  await expect(hiding).resolves.toBe(false);
  vi.advanceTimersByTime(200);
  await expect(reopening).resolves.toBe(true);
  expect(el.state).toBe('open');
  vi.advanceTimersByTime(5000);
  expect(el.state).toBe('open');
});

test('BACKD-A01-F09 waits for the delay before showing and a hide inside it shows nothing', async () => {
  const el = await add({ delay: '300' });
  const log = record(el);
  const quick = el.show();
  expect(el.state).toBe('pending');
  expect(el.visible).toBe(false);
  vi.advanceTimersByTime(299);
  expect(log).toEqual([]);
  const cancel = el.hide();
  await expect(quick).resolves.toBe(false);
  await expect(cancel).resolves.toBe(true);
  vi.advanceTimersByTime(1000);
  expect(log).toEqual([]);
  expect(el.state).toBe('hidden');
  void el.show();
  vi.advanceTimersByTime(300);
  expect(log).toEqual(['show:method']);
  expect(el.state).toBe('opening');
});

test('BACKD-A01-F09 keeps the backdrop for the minimum time and a new show cancels the wait', async () => {
  const el = await add({ 'min-duration': '1000' });
  const log = record(el);
  void el.show();
  vi.advanceTimersByTime(300);
  const hiding = el.hide();
  expect(log).toEqual(['show:method', 'shown:method']);
  vi.advanceTimersByTime(699);
  expect(log).toEqual(['show:method', 'shown:method']);
  vi.advanceTimersByTime(1);
  expect(log.slice(2)).toEqual(['hide:method']);
  vi.advanceTimersByTime(200);
  await expect(hiding).resolves.toBe(true);
  void el.show();
  vi.advanceTimersByTime(200);
  const pending = el.hide();
  const again = el.show();
  await expect(pending).resolves.toBe(false);
  await expect(again).resolves.toBe(true);
  vi.advanceTimersByTime(5000);
  expect(el.state).toBe('open');
});

test('BACKD-A01-F09 zero and invalid values mean no delay and no minimum', async () => {
  const el = await add({ delay: '0', 'min-duration': '0' });
  void el.show();
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(200);
  void el.hide();
  expect(el.state).toBe('closing');
  vi.advanceTimersByTime(200);
  el.delay = -50;
  el.minDuration = Number.NaN;
  void el.show();
  expect(el.state).toBe('opening');
  vi.advanceTimersByTime(200);
  void el.hide();
  expect(el.state).toBe('closing');
});

test('BACKD-A01-F09 removal during the delay never shows', async () => {
  const el = await add({ delay: '100' });
  const log = record(el);
  const shown = el.show();
  el.remove();
  vi.advanceTimersByTime(1000);
  await expect(shown).resolves.toBe(false);
  expect(log).toEqual([]);
});

function layout(boxes: Record<string, [number, number, number, number]>): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const [left, top, width, height] = boxes[
        this.id || this.getAttribute('part') || ''
      ] ?? [0, 0, 0, 0];
      return {
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        x: left,
        y: top,
        toJSON() {},
      };
    },
  );
}

test('BACKD-A01-F10 cuts a padded hole around the target', async () => {
  document.body.innerHTML = '<button id="target">Go</button>';
  layout({ base: [0, 0, 1000, 800], target: [100, 50, 200, 40] });
  const el = await add({
    spotlight: '#target',
    'spotlight-padding': '10',
    'spotlight-shape': 'rect',
  });
  await open(el);
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toBe(
    `clip-path: ${spotlightPath({ x: 90, y: 40, width: 220, height: 60 }, 'rect', 0)}`,
  );
  expect(
    spotlightPath({ x: 90, y: 40, width: 220, height: 60 }, 'rect', 0),
  ).toContain('M90 40h220v60h-220Z');
});

test('BACKD-A01-F10 supports rounded and circle shapes with a configurable radius', async () => {
  document.body.innerHTML = '<button id="target">Go</button>';
  layout({ base: [0, 0, 1000, 800], target: [100, 100, 100, 100] });
  const el = await add({ spotlight: '#target', 'spotlight-padding': '0' });
  await open(el);
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain('a8 8 0 0 1 8 8');
  el.spotlightRadius = 20;
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain('a20 20 0 0 1 20 20');
  el.spotlightRadius = 9999;
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain('a50 50 0 0 1 50 50');
  el.spotlightShape = 'circle';
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain('a50 50 0 1 0 100 0');
  el.spotlightRadius = 8;
  el.spotlightShape = 'blob';
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain('a8 8 0 0 1 8 8');
});

test('BACKD-A01-F10 follows a moving target after refresh and on resize', async () => {
  document.body.innerHTML = '<button id="target">Go</button>';
  layout({ base: [0, 0, 1000, 800], target: [100, 100, 100, 100] });
  const el = await add({
    spotlight: '#target',
    'spotlight-padding': '0',
    'spotlight-shape': 'rect',
  });
  await open(el);
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain(
    'M100 100h100v100h-100Z',
  );
  layout({ base: [0, 0, 1000, 800], target: [300, 120, 100, 100] });
  el.refresh();
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain(
    'M300 120h100v100h-100Z',
  );
  layout({ base: [0, 0, 1000, 800], target: [10, 20, 100, 100] });
  vi.stubGlobal('requestAnimationFrame', (cb: () => void) =>
    setTimeout(cb, 16),
  );
  window.dispatchEvent(new Event('resize'));
  await vi.advanceTimersByTimeAsync(40);
  await el.updateComplete;
  expect(part(el, 'dim').getAttribute('style')).toContain(
    'M10 20h100v100h-100Z',
  );
});

test('BACKD-A01-F10 no hole for a missing, removed or invalid target and none while hidden', async () => {
  document.body.innerHTML = '<button id="target">Go</button>';
  layout({ base: [0, 0, 1000, 800], target: [100, 100, 100, 100] });
  const el = await add({ spotlight: '#target' });
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(false);
  await open(el);
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(true);
  document.getElementById('target')!.remove();
  el.refresh();
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(false);
  el.spotlight = '###';
  await el.updateComplete;
  el.spotlight = '#missing';
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(false);
  const button = document.createElement('button');
  document.body.append(button);
  el.spotlight = button;
  await el.updateComplete;
  el.refresh();
  await el.updateComplete;
  button.id = 'target';
  el.refresh();
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(true);
  void el.hide();
  vi.advanceTimersByTime(200);
  await el.updateComplete;
  await el.updateComplete;
  expect(part(el, 'dim').hasAttribute('style')).toBe(false);
});

test('BACKD-A01-F10 the hole keeps the target reachable and the content layer does not block it', () => {
  const styles = WarBackdrop.styles.map(String).join('');
  expect(
    spotlightPath({ x: 0, y: 0, width: 10, height: 10 }, 'rect', 0),
  ).toMatch(/^path\(evenodd, "/);
  expect(styles).toMatch(/\[part='content'\][^}]*pointer-events: none/);
});

test('BACKD-A01-F11 covers edge to edge and pads only the content with safe-area insets', async () => {
  const el = await add();
  expect(part(el, 'base').classList.contains('safe')).toBe(false);
  el.setAttribute('safe-area', '');
  await el.updateComplete;
  expect(el.safeArea).toBe(true);
  expect(part(el, 'base').classList.contains('safe')).toBe(true);
  const styles = WarBackdrop.styles.map(String).join('');
  for (const side of ['top', 'right', 'bottom', 'left'])
    expect(styles).toContain(`env(safe-area-inset-${side}`);
  expect(styles).toMatch(/\[part='base'\]\s*\{[^}]*inset: 0/);
  expect(styles).toMatch(/\[part='dim'\]\s*\{[^}]*inset: 0/);
  expect(styles).toContain('--war-backdrop-inset-top');
  el.removeAttribute('safe-area');
  await el.updateComplete;
  expect(part(el, 'base').classList.contains('safe')).toBe(false);
});
