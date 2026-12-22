import { afterEach, expect, test } from 'vitest';
import {
  openExample,
  resetDom,
  type Example_ as C,
} from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(resetDom);
warmUpExample(() => openExample(Object.keys(checks)[0]!));

type Check = (c: C) => Promise<void> | void;
const part = (c: C, name: string) => c.$(`[part=${name}]`);

const checks: Record<string, Check> = {
  'DATE-A12-F01': async (c) => {
    expect(c.input()).toBe('2025-03-10 10:00');
    await c.button('Asia/Kolkata');
    expect(c.input()).toBe('2025-03-10 19:30');
    expect(c.note('Resolved zone')).toContain('Asia/Kolkata');
    expect(c.log()).not.toContain('value-change');
  },
  'DATE-A12-F02': async (c) => {
    await c.button('Pick 09:00 Tokyo');
    expect(c.note('Same instant')).toContain('2025-06-02T01:00:00+01:00');
  },
  'DATE-A12-F03': async (c) => {
    expect(c.input()).toBe('2025-07-01 10:00');
    await c.button('Pick 11:30 Berlin');
    expect(c.log()).toContain('2025-07-01T09:30:00Z');
  },
  'DATE-A12-F04': async (c) => {
    expect(c.note('preservedOffset')).toContain('-300');
    await c.button('Pick 12:00 Paris');
    expect(c.log()).toContain('-05:00');
  },
  'DATE-A12-F05': async (c) => {
    expect(c.note('Resolved')).toContain('Asia/Kolkata');
    await c.button('Europe/Berlinn');
    expect(c.log()).toContain('invalid-time-zone');
    expect(c.note('Resolved')).toContain('UTC');
  },
  'DATE-A12-F06': async (c) => {
    expect(part(c, 'offset-label').textContent).toBe('UTC+5:30');
    await c.button('iso');
    expect(part(c, 'offset-label').textContent).toBe('+05:30');
    await c.button('Asia/Kathmandu');
    expect(part(c, 'offset-label').textContent).toBe('+05:45');
  },
  'DATE-A12-F07': async (c) => {
    const select = part(c, 'zone-select') as HTMLSelectElement;
    select.value = 'Asia/Tokyo';
    select.dispatchEvent(new Event('change'));
    await c.settle();
    expect(c.input()).toBe('2025-03-10 23:00');
    expect(c.log()).toContain('display-time-zone-change');
  },
  'DATE-A12-F08': async (c) => {
    expect(c.all('[part=zone-select] optgroup').length).toBeGreaterThan(3);
    const search = part(c, 'zone-search') as HTMLInputElement;
    search.value = 'kolk';
    search.dispatchEvent(new Event('input'));
    await c.settle();
    expect(c.all('[part=zone-select] option')).toHaveLength(1);
    await c.button('Group by offset');
    expect(c.all('[part=zone-select] option')[0]!.textContent).toContain(
      'Kolkata',
    );
  },
  'DATE-A12-F09': async (c) => {
    const select = part(c, 'zone-select') as HTMLSelectElement;
    select.value = 'Asia/Tokyo';
    select.dispatchEvent(new Event('change'));
    await c.settle();
    expect(c.note('Instant')).toContain('2025-03-10T14:00');
    await c.button('Keep wall time');
    select.value = 'Europe/Berlin';
    select.dispatchEvent(new Event('change'));
    await c.settle();
    expect(c.note('Instant')).toContain('2025-03-10T22:00');
  },
  'DATE-A12-F10': async (c) => {
    const gaps = [...c.target.querySelectorAll('li[data-status=gap]')];
    expect(gaps.map((g) => g.textContent)).toEqual(['02:00 (skipped)']);
    await c.button('Fall day');
    expect(
      c.target.querySelectorAll('li[data-status=overlap-second]'),
    ).toHaveLength(1);
  },
  'DATE-A12-F11': async (c) => {
    await c.button('Pick 02:30');
    expect(c.input()).toBe('2024-03-10 03:30');
    await c.button('Policy backward');
    await c.button('Pick 02:30');
    expect(c.input()).toBe('2024-03-10 01:30');
    await c.button('Policy reject');
    await c.button('Pick 02:30');
    expect(c.log()).toContain('invalid-change');
  },
  'DATE-A12-F12': async (c) => {
    await c.button('Pick 01:30');
    const first = c.note('x') + String(c.el.getValue());
    await c.button('Policy later');
    await c.button('Pick 01:30');
    expect(String(c.el.getValue())).not.toBe(first.replace('', ''));
    expect(String(c.el.getValue())).toContain('2024-11-03T06:30');
  },
  'DATE-A12-F13': async (c) => {
    await c.button('Pick 01:30');
    expect(c.log()).toContain('overlap-prompt');
    await c.button('Second (later)');
    expect(c.note('Instant')).toContain('2024-11-03T06:30');
  },
  'DATE-A12-F14': async (c) => {
    expect(c.note('Day')).toContain('23 h, 23 hourly');
    await c.button('Fall day');
    expect(c.note('Day')).toContain('25 h, 25 hourly slots, repeated 1');
    await c.button('Fall day, hide repeats');
    expect(c.note('Day')).toContain('24 hourly');
  },
  'DATE-A12-F15': async (c) => {
    expect(c.input()).toBe('2025-03-10 09:00');
    await c.button('Asia/Tokyo');
    expect(c.note('Floating text')).toContain('2025-03-10T09:00:00');
  },
  'DATE-A12-F16': async (c) => {
    await c.button('toZoned 12:00 New York');
    expect(c.note('Result')).toContain(
      '2025-03-10T12:00:00-04:00[America/New_York]',
    );
    await c.button('toZoned 02:30 on spring day');
    expect(c.note('Result')).toContain('(gap)');
    await c.button('toFloating');
    expect(c.note('Result')).toContain('2025-03-11T01:00:00');
  },
  'DATE-A12-F17': async (c) => {
    await c.button('Pick 10:00');
    expect(c.log()).toContain('2025-06-02T10:00:00+02:00[Europe/Paris]');
    await c.button('Conflict: reject');
    expect(c.note('Conflict')).toContain('rejected');
  },
  'DATE-A12-F18': async (c) => {
    expect(c.input()).toBe('2025-05-04 19:20');
    await c.button('Pick 12:00');
    expect(c.log()).toContain('-05:00');
  },
  'DATE-A12-F19': async (c) => {
    await c.button('08:30 New York');
    expect(c.note('Check')).toContain('ok');
    await c.button('07:00 New York');
    expect(c.note('Check')).toContain('before-min');
    await c.button('12:30 New York');
    expect(c.note('Check')).toContain('disabled');
    await c.button('21:00 New York');
    expect(c.note('Check')).toContain('after-max');
  },
  'DATE-A12-F20': async (c) => {
    await c.button('+2 h elapsed');
    expect(c.note('Result')).toContain('01:30');
    await c.button('+2 h wall');
    expect(c.note('Result')).toContain('02:30');
  },
  'DATE-A12-F21': async (c) => {
    await c.type('2025-06-02 09:00 +02:00');
    expect(String(c.el.getValue())).toBe('2025-06-02T07:00:00.000Z');
    await c.type('2025-06-02 09:00 EST');
    expect(String(c.el.getValue())).toBe('2025-06-02T14:00:00.000Z');
    await c.button('Add JST');
    await c.type('2025-06-02 09:00 JST');
    expect(String(c.el.getValue())).toBe('2025-06-02T00:00:00.000Z');
  },
  'DATE-A12-F22': async (c) => {
    expect(part(c, 'offset-label').textContent).toBe('+10:00');
    await c.button('Newer rules');
    expect(part(c, 'offset-label').textContent).toBe('+10:30');
    await c.button('Broken provider');
    expect(part(c, 'offset-label').textContent).toBe('+09:00');
    expect(c.log()).toContain('provider-error');
  },
  'DATE-A12-F23': async (c) => {
    expect(c.note('Offsets')).toContain('1850: +00:18');
    await c.button('truncate');
    expect(c.note('Offsets')).toContain('1850: +00:17');
    await c.button('seconds');
    expect(c.note('Offsets')).toContain('1850: +00:17:30');
  },
  'DATE-A12-F24': async (c) => {
    expect(c.note('Pinned')).toContain('Asia/Tokyo at 2025-03-10T14:00');
    await c.button('Client zone');
    expect(c.el.resolvedDisplayTimeZone).toBe('Asia/Tokyo');
    expect(c.note('Hydration')).toContain('Asia/Tokyo');
  },
  'DATE-A12-F25': async (c) => {
    await c.button('Pick 02:30');
    await c.button('Asia/Tokyo');
    await c.button('Nope/Zone');
    expect(c.note('Log')).toBe(
      'Log: dstResolved > displayTimeZoneChange > displayTimeZoneChange > invalidTimeZone',
    );
  },
  'DATE-A12-F26': async (c) => {
    await c.button('Pick 02:30');
    expect(part(c, 'live').textContent?.trim()).toContain(
      'Moved forward to 03:30',
    );
    await c.button('terse');
    await c.button('Pick 02:30');
    expect(part(c, 'live').textContent?.trim()).toBe('Moved to 03:30');
    await c.button('Custom message');
    await c.button('Pick 02:30');
    expect(part(c, 'live').textContent?.trim()).toBe(
      'Hop! 02:30 became 03:30.',
    );
  },
};

test.each(Object.entries(checks))('%s', async (id, check) => {
  await check(await openExample(id));
});
