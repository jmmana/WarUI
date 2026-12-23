import { afterEach, describe, expect, it } from 'vitest';
import {
  createPicker,
  getAll,
  getColumn,
  getInput,
  getLabels,
  handlePress,
  handleType,
} from './__fixtures__/time-test-support.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe('DATE-A07-F08 native digits', () => {
  it('writes the digits the locale asks for and reads both kinds', async () => {
    const el = await createPicker({ lang: 'ar-EG', value: '18:05' });
    expect(getInput(el).value).toContain('١٨:٠٥');
    expect(getLabels(getColumn(el, 'Hours'))[1]).toBe('٠١');
    await handleType(el, '٠٧:٣٠');
    expect(el.value).toBe('07:30');
    await handleType(el, '08:15');
    expect(el.value).toBe('08:15');
  });
  it('follows numberingSystem and types ahead with native keys', async () => {
    const el = await createPicker({
      numberingSystem: 'arab',
      value: '10:00',
    });
    expect(getInput(el).value).toBe('١٠:٠٠');
    const hour = getColumn(el, 'Hours')[10]!;
    hour.focus();
    await handlePress(el, hour, '٧');
    expect(el.value).toBe('07:00');
    el.numberingSystem = 'latn';
    await el.updateComplete;
    expect(getInput(el).value).toBe('07:00');
  });
});

describe('DATE-A07-F14 time zone', () => {
  it('reads now and moments with an offset on the clock of the zone', async () => {
    const el = await createPicker({
      mode: 'datetime',
      timeZone: 'Asia/Tokyo',
      showNowButton: true,
      getNow: () => new Date('2024-03-15T20:00:00Z'),
      minDateTime: '2024-03-15T01:30:00Z',
      value: '2024-03-15T12:00',
    });
    // 01:30Z is 10:30 in Tokyo.
    expect(getColumn(el, 'Hours')[9]!.disabled).toBe(true);
    expect(getColumn(el, 'Hours')[11]!.disabled).toBe(false);
    getAll(el, '[part=now]')[0]!.click();
    await el.updateComplete;
    expect(el.value).toBe('2024-03-16T05:00');
  });
});

describe('DATE-A07-F10 lists', () => {
  it('takes height and scrolling, and goes round with copies', async () => {
    const proto = HTMLElement.prototype;
    Object.defineProperty(proto, 'scrollHeight', {
      configurable: true,
      get: () => 900,
    });
    const el = await createPicker({
      value: '08:40',
      wheelLoop: true,
      columnHeight: 200,
      scrollBehavior: 'instant',
    });
    await frame();
    const column = getAll(el, '[role=listbox]')[0]!;
    delete (proto as { scrollHeight?: number }).scrollHeight;
    expect(column.style.getPropertyValue('--war-time-column-height')).toBe(
      '200px',
    );
    expect(column.style.getPropertyValue('--war-time-column-scroll')).toBe(
      'auto',
    );
    expect(getColumn(el, 'Hours')).toHaveLength(24);
    const copies = [...column.querySelectorAll<HTMLElement>('[data-copy]')];
    expect(copies).toHaveLength(48);
    expect(copies[0]!.getAttribute('aria-hidden')).toBe('true');
    copies[5]!.click();
    await el.updateComplete;
    expect(el.value).toBe('05:40');
  });
});
