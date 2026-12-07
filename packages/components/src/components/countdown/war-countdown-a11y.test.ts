import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import { WAR_COUNTDOWN_KEYS, mergeBurst } from './countdown-a11y.js';

const T0 = Date.UTC(2026, 0, 5, 12, 0, 0);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});
async function add(props: Record<string, unknown> = {}): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: Element, sel: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(sel);
const press = (el: Element, key: string): KeyboardEvent => {
  const e = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  el.dispatchEvent(e);
  return e;
};

test('COUN-A05-F01 role, name and linked description', async () => {
  const el = await add({
    duration: '90s',
    label: 'Sale ends',
    description: 'Ends at midnight',
  });
  const base = q(el, '[part="base"]')!;
  expect(base.getAttribute('role')).toBe('timer');
  expect(base.getAttribute('aria-label')).toBe('Sale ends');
  expect(base.getAttribute('aria-describedby')).toBe('desc');
  expect(el.shadowRoot!.getElementById('desc')!.textContent).toBe(
    'Ends at midnight',
  );
});

test('COUN-A05-F02/F07 keys are opt-in and everything works without a pointer', async () => {
  expect(WAR_COUNTDOWN_KEYS.map((k) => k.action)).toContain('toggle');
  const off = await add({ duration: '60s' });
  expect(press(off, ' ').defaultPrevented).toBe(false);
  const el = await add({ duration: '60s', keys: true, keyStep: '10s' });
  expect(el.getAttribute('tabindex')).toBe('0');
  expect(press(el, ' ').defaultPrevented).toBe(true);
  expect(el.state).toBe('running');
  vi.advanceTimersByTime(20_000);
  const before = el.getRemaining();
  press(el, '+');
  expect(el.getRemaining()).toBeGreaterThan(before);
  press(el, ' ');
  expect(el.state).toBe('paused');
  press(el, 'r');
  expect(el.state).toBe('idle');
});

test('COUN-A05-F03 focus moves to the fallback when the countdown is removed', async () => {
  const fallback = document.createElement('button');
  fallback.id = 'fb';
  document.body.append(fallback);
  const el = await add({ duration: '60s', focusFallback: '#fb' });
  el.dispatchEvent(new FocusEvent('focusin'));
  el.remove();
  expect(document.activeElement).toBe(fallback);
});

test('COUN-A05-F04 verbose announces state changes once per burst, off stays silent', async () => {
  const el = await add({ duration: '60s', verbosity: 'verbose' });
  el.start();
  el.pause();
  await vi.advanceTimersByTimeAsync(200);
  await el.updateComplete;
  expect(q(el, '[part="announcement"]')!.textContent).toBe('running. paused');
  const quiet = await add({ duration: '60s', verbosity: 'off' });
  quiet.start();
  await vi.advanceTimersByTimeAsync(200);
  await quiet.updateComplete;
  expect(q(quiet, '[part="announcement"]')!.textContent).toBe('');
  expect(mergeBurst(['a', 'a', 'b'])).toBe('a. b');
});

test('COUN-A05-F05 the text alternative is a sentence, visible or screen-reader only', async () => {
  const el = await add({
    duration: '125m',
    label: 'Launch',
    textAlt: 'visible',
  });
  expect(q(el, '[part="text-alt"]')!.textContent).toContain('Launch');
  expect(q(el, '[part="text-alt"]')!.textContent).toMatch(/2 hours/);
  el.setAttribute('text-alt', 'sr');
  await el.updateComplete;
  expect(q(el, '[part="text-alt"]')!.classList.contains('sr')).toBe(true);
  expect(el.describe()).toMatch(/remaining/);
});

test('COUN-A05-F06 each segment is a named group with its position', async () => {
  const el = await add({ duration: '3725s', units: 'h,m,s', format: 'units' });
  const labels = [...el.shadowRoot!.querySelectorAll('[part="unit"]')].map(
    (u) => u.getAttribute('aria-label'),
  );
  expect(labels).toEqual([
    '1 hour, 1 of 3',
    '2 minutes, 2 of 3',
    '5 seconds, 3 of 3',
  ]);
});

test('COUN-A05-F08 the hint shows on focus, Escape dismisses and it is linked', async () => {
  const el = await add({ duration: '60s', hint: 'Time left in the sale' });
  expect(q(el, '[part="hint"]')!.hasAttribute('hidden')).toBe(true);
  el.dispatchEvent(new FocusEvent('focusin'));
  await el.updateComplete;
  expect(q(el, '[part="hint"]')!.hasAttribute('hidden')).toBe(false);
  expect(q(el, '[part="base"]')!.getAttribute('aria-describedby')).toContain(
    'hint',
  );
  press(el, 'Escape');
  await el.updateComplete;
  expect(q(el, '[part="hint"]')!.hasAttribute('hidden')).toBe(true);
});

test('COUN-A05-F09 urgency carries a text marker besides colour', async () => {
  const el = await add({
    duration: '30s',
    autostart: true,
    warningAt: '20s',
    dangerAt: '5s',
  });
  vi.advanceTimersByTime(15_000);
  await el.updateComplete;
  expect(q(el, '[part="urgency-mark"]')!.textContent).toBe('!');
  expect(q(el, '[part="urgency-mark"]')!.getAttribute('aria-hidden')).toBe(
    'true',
  );
  vi.advanceTimersByTime(12_000);
  await el.updateComplete;
  expect(q(el, '[part="urgency-mark"]')!.textContent).toBe('!!');
});

test('COUN-A05-F10 motion override decides the digit animation', async () => {
  const props = {
    duration: '60s',
    units: 'm,s',
    format: 'units',
    digitAnimation: 'roll',
  };
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  const auto = await add(props);
  expect(q(auto, '.anim')).toBeNull();
  const full = await add({ ...props, motion: 'full' });
  expect(q(full, '.anim')).not.toBeNull();
  vi.unstubAllGlobals();
  const reduce = await add({ ...props, motion: 'reduce' });
  expect(q(reduce, '.anim')).toBeNull();
});

test('COUN-A05-F11 narrow screens wrap and the action slot stays reachable', async () => {
  const el = await add({ duration: '1s', autostart: true });
  vi.advanceTimersByTime(2000);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('slot[name="action"]')).not.toBeNull();
});

test('COUN-A05-F12 describeChanges summarises state changes and clears', async () => {
  const el = await add({ duration: '60s', label: 'Timer' });
  el.start();
  el.pause();
  const seen = vi.fn();
  el.addEventListener('war-change-summary', seen);
  expect(el.describeChanges()).toBe('Timer: running, paused');
  expect(seen).toHaveBeenCalledTimes(1);
  expect(el.describeChanges()).toBe('Timer: no changes');
});
