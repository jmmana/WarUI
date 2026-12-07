import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarCountdown } from './war-countdown.js';
import { googleCalendarUrl, icsDataUrl } from './countdown-actions.js';

const T0 = Date.UTC(2026, 0, 5, 12, 0, 0);
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(T0);
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  localStorage.clear();
});
async function add(props: Record<string, unknown> = {}): Promise<WarCountdown> {
  const el = new WarCountdown();
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const listen = (el: WarCountdown, name: string): CustomEvent[] => {
  const list: CustomEvent[] = [];
  el.addEventListener(`war-${name}`, (e) => list.push(e as CustomEvent));
  return list;
};

test('COUN-A03-F01 finish fires once, also after a long jump', async () => {
  const el = await add({ duration: '10s', autostart: true });
  const done = listen(el, 'finish');
  vi.setSystemTime(T0 + 3_600_000);
  vi.advanceTimersByTime(11_000);
  await el.updateComplete;
  expect(done).toHaveLength(1);
  vi.advanceTimersByTime(5000);
  expect(done).toHaveLength(1);
});

test('COUN-A03-F02 tick events carry typed parts', async () => {
  const el = await add({ duration: '90s', autostart: true, interval: 500 });
  const ticks = listen(el, 'tick');
  vi.advanceTimersByTime(1000);
  const last = ticks.at(-1)!.detail as {
    parts: { minutes: number; seconds: number; total: number };
  };
  expect(last.parts.total).toBeLessThanOrEqual(89);
  expect(last.parts.minutes).toBe(1);
  expect(ticks.length).toBeGreaterThanOrEqual(2);
});

test('COUN-A03-F03 milestones fire once each, including skipped ones', async () => {
  const el = await add({
    duration: '20m',
    autostart: true,
    milestones: '10m,1m',
  });
  const hits = listen(el, 'milestone');
  vi.advanceTimersByTime(11 * 60_000);
  expect(hits.map((e) => (e.detail as { at: number }).at)).toEqual([600]);
  vi.advanceTimersByTime(9 * 60_000);
  expect(hits.map((e) => (e.detail as { at: number }).at)).toEqual([600, 60]);
});

test('COUN-A03-F04 start-at and start-when load start explicitly', async () => {
  const later = await add({ duration: '1m', startAt: T0 + 5000 });
  expect(later.state).toBe('idle');
  vi.advanceTimersByTime(5100);
  expect(later.state).toBe('running');
  const now = await add({ duration: '1m', startWhen: 'load' });
  expect(now.state).toBe('running');
  const manual = await add({ duration: '1m' });
  expect(manual.state).toBe('idle');
});

test('COUN-A03-F05 action slot shows only when finished', async () => {
  const el = await add({ duration: '2s', autostart: true });
  expect(el.shadowRoot!.querySelector('[part="action"]')).toBeNull();
  vi.advanceTimersByTime(3000);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('slot[name="action"]')).not.toBeNull();
});

test('COUN-A03-F06/F11 reminders and cues are events only', async () => {
  const el = await add({
    duration: '120s',
    autostart: true,
    reminders: '60s',
    cueAt: '30s',
  });
  const reminders = listen(el, 'reminder');
  const cues = listen(el, 'cue');
  vi.advanceTimersByTime(100_000);
  expect(reminders).toHaveLength(1);
  expect(cues).toHaveLength(1);
});

test('COUN-A03-F07 calendar links carry the title and range', async () => {
  const start = Date.UTC(2026, 1, 1, 10, 0, 0);
  const url = googleCalendarUrl({
    title: 'Launch, party',
    start,
    durationMs: 3_600_000,
  });
  expect(url).toContain('dates=20260201T100000Z%2F20260201T110000Z');
  expect(url).toContain('text=Launch%2C+party');
  const ics = decodeURIComponent(
    icsDataUrl({ title: 'A;B', details: 'x\ny', start, durationMs: 60_000 }),
  );
  expect(ics).toContain('SUMMARY:A\;B');
  expect(ics).toContain('DESCRIPTION:x\\ny');
  const el = await add({ target: new Date(start), calendarTitle: 'Launch' });
  expect(el.calendarLink('google')).toContain('text=Launch');
  expect(el.calendarLink('ics')).toMatch(/^data:text\/calendar/);
  expect((await add()).calendarLink()).toBeUndefined();
});

test('COUN-A03-F08 persist-key restores the run after a reload', async () => {
  const a = await add({ duration: '10m', autostart: true, persistKey: 'k' });
  vi.advanceTimersByTime(60_000);
  a.remove();
  const b = await add({ duration: '10m', persistKey: 'k' });
  expect(b.state).toBe('running');
  expect(b.getRemaining()).toBeLessThanOrEqual(540_000);
  b.reset();
  expect(localStorage.getItem('war-countdown:k')).toBeNull();
});

test('COUN-A03-F09 sync-key shares start between instances', async () => {
  const posted: string[] = [];
  const channels: { onmessage: ((e: { data: string }) => void) | null }[] = [];
  vi.stubGlobal(
    'BroadcastChannel',
    class {
      onmessage: ((e: { data: string }) => void) | null = null;
      constructor() {
        channels.push(this);
      }
      postMessage(data: string): void {
        posted.push(data);
        for (const c of channels) if (c !== this) c.onmessage?.({ data });
      }
      close(): void {}
    },
  );
  const a = await add({ duration: '10m', syncKey: 'x' });
  const b = await add({ duration: '10m', syncKey: 'x' });
  a.start();
  expect(b.state).toBe('running');
  a.pause();
  expect(b.state).toBe('paused');
  vi.unstubAllGlobals();
});

test('COUN-A03-F10 pause-when-hidden pauses and resumes', async () => {
  const el = await add({
    duration: '10m',
    autostart: true,
    pauseWhenHidden: true,
  });
  const set = (v: 'hidden' | 'visible'): void => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => v,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  };
  set('hidden');
  expect(el.state).toBe('paused');
  vi.advanceTimersByTime(60_000);
  set('visible');
  expect(el.state).toBe('running');
  expect(el.getRemaining()).toBeGreaterThan(590_000);
});

test('COUN-A03-F12 API is safe before mount and during a run', async () => {
  const el = new WarCountdown();
  el.duration = '30s';
  el.start();
  expect(el.getRemaining()).toBeLessThanOrEqual(30_000);
  document.body.append(el);
  await el.updateComplete;
  el.setTarget(T0 + 5000);
  expect(Math.round(el.getRemaining() / 1000)).toBe(5);
  el.reset();
  el.pause();
  el.start();
  expect(['idle', 'running']).toContain(el.state);
});
