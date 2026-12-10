import { afterEach, describe, expect, test } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(attrs: string): Promise<WarDateTimePicker> {
  document.body.innerHTML = `<war-date-time-picker ${attrs}></war-date-time-picker>`;
  const el = document.querySelector(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  await el.updateComplete;
  return el;
}
const part = (el: WarDateTimePicker, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);

describe('war-date-time-picker zones', () => {
  test('shows the value in the display zone and keeps the instant', async () => {
    const el = await mount(
      'mode="datetime" value-type="iso" iso-format="utc" format="yyyy-MM-dd HH:mm" display-time-zone="America/New_York" default-value="2025-03-10T14:00:00Z"',
    );
    expect(part(el, 'input')).toBeTruthy();
    expect((part(el, 'input') as HTMLInputElement).value).toBe(
      '2025-03-10 10:00',
    );
    el.displayTimeZone = 'Asia/Kolkata';
    await el.updateComplete;
    expect((part(el, 'input') as HTMLInputElement).value).toBe(
      '2025-03-10 19:30',
    );
  });

  test('offset label follows the zone', async () => {
    const el = await mount(
      'mode="datetime" default-value="2025-03-10T14:00:00Z" iso-format="utc" display-time-zone="Asia/Kolkata" show-offset-label',
    );
    expect(part(el, 'offset-label')!.textContent).toBe('UTC+5:30');
    el.offsetLabelFormat = 'iso';
    await el.updateComplete;
    expect(part(el, 'offset-label')!.textContent).toBe('+05:30');
  });

  test('zone selector changes the display zone and emits an event', async () => {
    const el = await mount(
      'mode="datetime" default-value="2025-03-10T14:00:00Z" iso-format="utc" display-time-zone="UTC" show-zone-selector',
    );
    const seen: unknown[] = [];
    el.addEventListener('war-display-time-zone-change', (e) =>
      seen.push((e as CustomEvent<Record<string, unknown>>).detail),
    );
    const select = part(el, 'zone-select') as unknown as HTMLSelectElement;
    select.value = 'Asia/Tokyo';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(el.displayTimeZone).toBe('Asia/Tokyo');
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ from: 'UTC', to: 'Asia/Tokyo' });
  });

  test('an unknown zone falls back and raises an event', async () => {
    document.body.innerHTML =
      '<war-date-time-picker mode="datetime" display-time-zone="Europe/Berlinn"></war-date-time-picker>';
    const el = document.querySelector(
      'war-date-time-picker',
    ) as WarDateTimePicker;
    const seen: unknown[] = [];
    el.addEventListener('war-invalid-time-zone', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    await el.updateComplete;
    await Promise.resolve();
    expect(seen).toEqual([{ zone: 'Europe/Berlinn', fallback: 'UTC' }]);
  });

  test('value mode adds the expressed string to value-change', async () => {
    const el = await mount(
      'mode="datetime" value-mode="zoned" display-time-zone="Asia/Tokyo" value-time-zone="Europe/London" format="yyyy-MM-dd HH:mm"',
    );
    const seen: Array<Record<string, unknown>> = [];
    el.addEventListener('war-value-change', (e) =>
      seen.push((e as CustomEvent<Record<string, unknown>>).detail),
    );
    const input = part(el, 'input') as HTMLInputElement;
    input.value = '2025-06-02 09:00';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect(seen.at(-1)?.zoned).toBe('2025-06-02T01:00:00+01:00[Europe/London]');
  });

  const NY =
    'mode="datetime" iso-format="utc" display-time-zone="America/New_York" default-value="2024-03-10T12:00:00Z"';
  const gap = Date.UTC(2024, 2, 10, 2, 30);
  const overlap = Date.UTC(2024, 10, 3, 1, 30);

  test('gap policy moves or refuses a nonexistent time', async () => {
    const el = await mount(`${NY} gap-policy="forward" announce-adjustments`);
    const seen: string[] = [];
    el.addEventListener('war-dst-resolved', () => seen.push('resolved'));
    el.addEventListener('war-announce', (e) =>
      seen.push((e as CustomEvent<{ message: string }>).detail.message),
    );
    el.pickWallTime(gap);
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-03-10T07:30:00.000Z');
    expect(seen[0]).toBe('resolved');
    expect(seen[1]).toContain('Moved forward to 03:30');
    el.gapPolicy = 'backward';
    el.pickWallTime(gap);
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-03-10T06:30:00.000Z');
    el.gapPolicy = 'reject';
    const bad: unknown[] = [];
    el.addEventListener('war-invalid-change', (e) =>
      bad.push((e as CustomEvent).detail),
    );
    el.pickWallTime(gap);
    await el.updateComplete;
    expect(bad).toHaveLength(1);
  });

  test('overlap policy and the repeated-time prompt', async () => {
    const el = await mount(`${NY} overlap-policy="later"`);
    el.pickWallTime(overlap);
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-11-03T06:30:00.000Z');
    el.overlapPolicy = 'prompt';
    const asked: unknown[] = [];
    el.addEventListener('war-overlap-prompt', (e) =>
      asked.push((e as CustomEvent).detail),
    );
    el.pickWallTime(overlap);
    await el.updateComplete;
    expect(asked).toHaveLength(1);
    el.chooseOverlap('earlier');
    await el.updateComplete;
    expect(el.getValue()).toBe('2024-11-03T05:30:00.000Z');
  });

  test('keep-wall zone change moves the instant', async () => {
    const el = await mount(
      'mode="datetime" iso-format="utc" display-time-zone="UTC" zone-change-policy="keep-wall" show-zone-selector default-value="2025-03-10T14:00:00Z"',
    );
    const select = part(el, 'zone-select') as unknown as HTMLSelectElement;
    select.value = 'Asia/Tokyo';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect(el.getValue()).toBe('2025-03-10T05:00:00.000Z');
  });

  test('typed offsets and abbreviations convert to the display zone', async () => {
    const el = await mount(
      'mode="datetime" iso-format="utc" display-time-zone="UTC" allow-zone-in-input format="yyyy-MM-dd HH:mm"',
    );
    const input = part(el, 'input') as HTMLInputElement;
    input.value = '2025-06-02 09:00 +02:00';
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new FocusEvent('blur'));
    await el.updateComplete;
    expect((el.getValue() as Date).toISOString()).toBe(
      '2025-06-02T07:00:00.000Z',
    );
  });

  test('a provider supplies the offset label and reports errors', async () => {
    const el = await mount(
      'mode="datetime" iso-format="utc" display-time-zone="Asia/Tokyo" show-offset-label offset-label-format="iso" default-value="2025-03-10T14:00:00Z"',
    );
    el.timeZoneProvider = {
      version: 't',
      isValid: () => true,
      offsetMinutes: () => 90,
    };
    await el.updateComplete;
    expect(part(el, 'offset-label')!.textContent).toBe('+01:30');
    el.timeZoneProvider = {
      version: 't',
      isValid: () => true,
      offsetMinutes: () => {
        throw new Error('boom');
      },
    };
    const errors: unknown[] = [];
    el.addEventListener('war-provider-error', (e) =>
      errors.push((e as CustomEvent).detail),
    );
    await el.updateComplete;
    expect(errors.length).toBeGreaterThan(0);
  });
});
