import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import { WarCountdownList } from './war-countdown-list.js';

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
const q = (el: Element, sel: string): Element | null =>
  el.shadowRoot!.querySelector(sel);
const listen = (el: Element, name: string): CustomEvent[] => {
  const list: CustomEvent[] = [];
  el.addEventListener(`war-${name}`, (e) => list.push(e as CustomEvent));
  return list;
};

test('COUN-A04-F01 hide-when-finished hides the banner when over', async () => {
  const el = await add({
    duration: '3s',
    autostart: true,
    hideWhenFinished: true,
  });
  expect(el.hasAttribute('hidden')).toBe(false);
  vi.advanceTimersByTime(4000);
  await el.updateComplete;
  expect(el.hasAttribute('hidden')).toBe(true);
});

test('COUN-A04-F02 early-access switches the phase', async () => {
  const el = await add({
    duration: '60s',
    autostart: true,
    earlyAccess: '20s',
  });
  const phases = listen(el, 'phase-change');
  expect(el.getAttribute('data-phase')).toBe('waiting');
  vi.advanceTimersByTime(45_000);
  expect(el.getAttribute('data-phase')).toBe('early');
  vi.advanceTimersByTime(20_000);
  expect(el.getAttribute('data-phase')).toBe('live');
  expect(phases.map((p) => (p.detail as { phase: string }).phase)).toEqual([
    'early',
    'live',
  ]);
});

test('COUN-A04-F03 extra time can be added during a section', async () => {
  const el = await add({ duration: '60s', autostart: true, warningAt: '10s' });
  vi.advanceTimersByTime(55_000);
  await el.updateComplete;
  expect(q(el, '[part="base"]')!.getAttribute('data-urgency')).toBe('warning');
  el.add(30_000);
  await el.updateComplete;
  expect(q(el, '[part="base"]')!.getAttribute('data-urgency')).toBeNull();
});

test('COUN-A04-F04 activity resets until the warning window', async () => {
  const el = await add({
    duration: '60s',
    autostart: true,
    resetOnActivity: true,
    warningAt: '10s',
  });
  vi.advanceTimersByTime(30_000);
  document.dispatchEvent(new Event('pointerdown'));
  expect(el.getRemaining()).toBeGreaterThan(55_000);
  vi.advanceTimersByTime(52_000);
  const left = el.getRemaining();
  document.dispatchEvent(new Event('pointerdown'));
  expect(el.getRemaining()).toBeLessThanOrEqual(left);
});

test('COUN-A04-F05 restart explicitly restarts a resend timer', async () => {
  const el = await add({ duration: '30s', autostart: true });
  vi.advanceTimersByTime(31_000);
  expect(el.state).toBe('finished');
  el.restart();
  expect(el.state).toBe('running');
  expect(el.getRemaining()).toBeGreaterThan(29_000);
});

test('COUN-A04-F06/F10 list renders keyed items on one clock and runs a sequence', async () => {
  const list = new WarCountdownList();
  list.sequence = true;
  list.interval = 200;
  list.items = [
    { id: 'a', label: 'Warm up', duration: '2s' },
    { id: 'b', label: 'Work', duration: '2s' },
  ];
  document.body.append(list);
  await list.updateComplete;
  const done: string[] = [];
  list.addEventListener('war-item-finish', (e) =>
    done.push((e as CustomEvent<{ id: string }>).detail.id),
  );
  const ended = vi.fn();
  list.addEventListener('war-sequence-end', ended);
  list.start();
  expect(list.countdowns.map((c) => c.state)).toEqual(['running', 'idle']);
  for (let i = 0; i < 30; i++) {
    vi.advanceTimersByTime(200);
    await list.updateComplete;
    await Promise.all(list.countdowns.map((c) => c.updateComplete));
  }
  expect(done).toEqual(['a', 'b']);
  expect(ended).toHaveBeenCalledTimes(1);
  list.items = [{ id: 'b', label: 'Work', duration: '2s' }];
  await list.updateComplete;
  expect(list.countdowns).toHaveLength(1);
});

test('COUN-A04-F07 extendIfWithin extends late bids only', async () => {
  const el = await add({ duration: '60s', autostart: true });
  const ext = listen(el, 'extend');
  expect(el.extendIfWithin(10_000, 30_000)).toBe(false);
  vi.advanceTimersByTime(55_000);
  expect(el.extendIfWithin(10_000, 30_000)).toBe(true);
  expect(ext).toHaveLength(1);
  expect(el.getRemaining()).toBeGreaterThan(30_000);
});

test('COUN-A04-F08 page layout reveals slotted content when finished', async () => {
  const el = await add({ duration: '2s', autostart: true, page: true });
  expect(q(el, 'slot[name="background"]')).not.toBeNull();
  expect(q(el, 'slot[name="reveal"]')).toBeNull();
  vi.advanceTimersByTime(3000);
  await el.updateComplete;
  expect(q(el, 'slot[name="reveal"]')).not.toBeNull();
});

test('COUN-A04-F09 progress-from shows the elapsed share and percent', async () => {
  const el = await add({
    target: T0 + 100_000,
    progressFrom: T0,
    progress: 'bar',
    showPercent: true,
  });
  vi.advanceTimersByTime(25_000);
  el.requestUpdate();
  await el.updateComplete;
  expect(q(el, '[part="percent"]')!.textContent).toBe('25%');
  expect(q(el, '[part="progress-fill"]')!.getAttribute('style')).toContain(
    '25',
  );
});

test('COUN-A04-F11 start, pause, resume and finish events carry plain data', async () => {
  const el = await add({ duration: '5s' });
  const names = ['start', 'pause', 'resume', 'finish'];
  const seen: string[] = [];
  const payloads: unknown[] = [];
  for (const n of names)
    el.addEventListener(`war-${n}`, (e) => {
      seen.push(n);
      payloads.push((e as CustomEvent).detail);
    });
  el.start();
  el.pause();
  el.resume();
  vi.advanceTimersByTime(6000);
  expect(seen).toEqual(names);
  expect(JSON.parse(JSON.stringify(payloads)) as unknown).toEqual(payloads);
});

test('COUN-A04-F12 print-text renders a fixed text for print only', async () => {
  const el = await add({ duration: '90s', printText: 'Starts at 9:00' });
  expect(q(el, '[part="print-text"]')!.textContent).toBe('Starts at 9:00');
  expect(q(el, '[part="base"]')!.hasAttribute('data-print-text')).toBe(true);
  expect(
    (await add({ duration: '90s' })).shadowRoot!.querySelector(
      '[part="print-text"]',
    ),
  ).toBeNull();
});
