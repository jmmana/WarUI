import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import {
  breakdown,
  parseUnits,
  renderTemplate,
  templateNeeds,
  trimEmpty,
} from './countdown-display.js';

const T0 = Date.UTC(2026, 0, 5, 12, 0, 0);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});
async function add(props: Record<string, unknown> = {}): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarCountdown, sel: string): Element | null =>
  el.shadowRoot!.querySelector(sel);
const value = (el: WarCountdown): string =>
  q(el, '[part="value"]')?.textContent ?? '';
const HOUR = 3_600_000;

test('COUN-A02-F01/F03 units, hide-empty and rollup keep totals exact', () => {
  expect(parseUnits('s,h,x')).toEqual(['h', 's']);
  const r = breakdown(26 * HOUR + 65_000, 'down', ['h', 'm', 's'], 0);
  expect(r.cells.map((c) => c.value)).toEqual([26, 1, 5]);
  const d = breakdown(26 * HOUR, 'down', ['d', 'h'], 0);
  expect(d.cells.map((c) => c.value)).toEqual([1, 2]);
  expect(
    trimEmpty(breakdown(75_000, 'down', ['d', 'h', 'm', 's'], 0).cells).map(
      (c) => c.unit,
    ),
  ).toEqual(['m', 's']);
});

test('COUN-A02-F02 labels and separators render and are configurable', async () => {
  const el = await add({
    duration: '1m',
    labels: true,
    separator: '|',
    units: 'm,s',
  });
  expect(q(el, '[part="unit-label"]')).not.toBeNull();
  expect(q(el, '[part="separator"]')?.textContent).toBe('|');
});

test('COUN-A02-F04 fraction digits cap the update rate', async () => {
  const el = await add({ duration: 5000, fraction: 1, autostart: true });
  expect(value(el)).toMatch(/\.\d$/);
  const spy = vi.fn();
  el.addEventListener('war-tick', spy);
  vi.advanceTimersByTime(1000);
  expect(spy.mock.calls.length).toBeGreaterThanOrEqual(9);
  expect(spy.mock.calls.length).toBeLessThanOrEqual(11);
});

test('COUN-A02-F05 text format is human readable', async () => {
  const el = await add({ duration: '2h', format: 'text' });
  expect(value(el)).toMatch(/2 hours/i);
  expect(value(el)).toMatch(/remaining/i);
});

test('COUN-A02-F06 template tokens are validated', () => {
  const need = templateNeeds('mm:ss.SSS [min]');
  expect(need.units).toEqual(['m', 's']);
  expect(need.fraction).toBe(3);
  expect(
    renderTemplate('mm:ss.SS [mm]', breakdown(61_230, 'down', ['m', 's'], 2)),
  ).toBe('01:01.23 mm');
  expect(renderTemplate('q', breakdown(1000, 'down', ['s'], 0))).toBe('q');
});

test('COUN-A02-F07 digit animation classes, none by default', async () => {
  expect(q(await add({ duration: '1m' }), '.anim')).toBeNull();
  const el = await add({
    duration: '1m',
    digitAnimation: 'roll',
    units: 'm,s',
  });
  expect(q(el, '.anim.roll .digit')).not.toBeNull();
});

test('COUN-A02-F08 progress bar and ring show the remaining share', async () => {
  const el = await add({ duration: '100s', progress: 'bar', autostart: true });
  vi.advanceTimersByTime(25_000);
  await el.updateComplete;
  expect(q(el, '[part="progress-fill"]')?.getAttribute('style')).toContain(
    '75',
  );
  el.progress = 'ring';
  await el.updateComplete;
  expect(
    q(el, '[data-kind="ring"] .fill')?.getAttribute('stroke-dasharray'),
  ).toContain('75');
});

test('COUN-A02-F09 cards layout shows a label per unit', async () => {
  const el = await add({ duration: '90s', layout: 'cards', units: 'm,s' });
  expect(el.shadowRoot!.querySelectorAll('[part="unit"]')).toHaveLength(2);
  expect(q(el, '[data-layout="cards"]')).not.toBeNull();
});

test('COUN-A02-F10 finished text replaces the value and state is exposed', async () => {
  const el = await add({
    duration: '2s',
    autostart: true,
    finishedText: 'Started',
  });
  vi.advanceTimersByTime(3000);
  await el.updateComplete;
  expect(el.state).toBe('finished');
  expect(q(el, '[part="finished"]')?.textContent).toContain('Started');
  expect(q(el, '[part="base"]')?.getAttribute('data-state')).toBe('finished');
});

test('COUN-A02-F11 urgency follows warning and danger thresholds', async () => {
  const el = await add({
    duration: '100s',
    autostart: true,
    warningAt: '30s',
    dangerAt: '10s',
  });
  const urgency = (): string | null =>
    q(el, '[part="base"]')!.getAttribute('data-urgency');
  expect(urgency()).toBeNull();
  vi.advanceTimersByTime(75_000);
  await el.updateComplete;
  expect(urgency()).toBe('warning');
  vi.advanceTimersByTime(20_000);
  await el.updateComplete;
  expect(urgency()).toBe('danger');
});

test('COUN-A02-F12 compact drops leading zero units and padding', async () => {
  const el = await add({ duration: '65s', compact: true });
  expect(value(el)).toBe('1:05');
  expect(el.hasAttribute('compact')).toBe(true);
});
