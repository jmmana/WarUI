import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPicker,
  getAll,
  getEvents,
  handlePress,
} from './__fixtures__/time-test-support.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function createClock(props: Partial<WarDatePicker> = {}) {
  const el = await createPicker({ timePresentation: 'clock', ...props });
  await vi.waitFor(() => expect(getAll(el, '[part=dial]')).toHaveLength(1));
  return el;
}
const getMarks = (el: WarDatePicker) => getAll(el, '.dial .mark');
const getMark = (el: WarDatePicker, text: string) =>
  getMarks(el).find((mark) => mark.textContent.trim() === text)!;
const handleMark = async (el: WarDatePicker, text: string) => {
  getMark(el, text).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await el.updateComplete;
};
const getProxy = (el: WarDatePicker) => getAll(el, '[part=dial-proxy]')[0]!;

describe('DATE-A07-F12 clock face', () => {
  it('puts 12 to 23 on the inner ring and moves on to minutes', async () => {
    const el = await createClock({ value: '09:00' });
    expect(getMarks(el)).toHaveLength(24);
    const seen = getEvents(el, 'view-change');
    await handleMark(el, '15');
    expect(el.value).toBe('15:00');
    expect(seen).toEqual([['view-change', { view: 'minutes' }]]);
    await handleMark(el, '25');
    expect(el.value).toBe('15:25');
  });
  it('snaps to the minute step and refuses disabled positions', async () => {
    const el = await createClock({
      value: '09:00',
      minuteStep: 5,
      minTime: '09:00',
      clockAutoAdvance: false,
    });
    await handleMark(el, '8');
    expect(el.value).toBe('09:00');
    expect(getMark(el, '8').getAttribute('data-disabled')).not.toBeNull();
  });
  it('is a slider with words, moved by arrows, Enter going to minutes', async () => {
    const el = await createClock({ value: '03:00', hourCycle: 'h12' });
    expect(getProxy(el).getAttribute('role')).toBe('slider');
    expect(getProxy(el).getAttribute('aria-valuetext')).toContain("3 o'clock");
    getProxy(el).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp' }),
    );
    await el.updateComplete;
    expect(el.value).toBe('04:00');
    const seen = getEvents(el, 'view-change');
    getProxy(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(seen).toEqual([['view-change', { view: 'minutes' }]]);
    expect(getAll(el, '[part=clock-am]')).toHaveLength(1);
  });
  it('chooses the milliseconds in a column beside the dial', async () => {
    const el = await createClock({
      value: '03:00:00.250',
      showMilliseconds: true,
      millisecondStep: 50,
    });
    const options = getAll(el, '[aria-label="Milliseconds"] [role=option]');
    expect(options).toHaveLength(20);
    options[6]!.click();
    await el.updateComplete;
    expect(el.value).toBe('03:00:00.300');
    await handleMark(el, '5');
    expect(el.value).toBe('05:00:00.300');
  });
  it('moves in that list with the keys, after the dial in the tab order', async () => {
    const el = await createClock({
      value: '03:00:00.250',
      showMilliseconds: true,
      millisecondStep: 50,
    });
    const list = getAll(el, '[aria-label="Milliseconds"]')[0]!;
    expect(
      getProxy(el).compareDocumentPosition(list) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const stops = getAll(el, '[aria-label="Milliseconds"] [tabindex="0"]');
    expect(stops).toHaveLength(1);
    stops[0]!.focus();
    await handlePress(el, stops[0]!, 'ArrowDown');
    expect(el.value).toBe('03:00:00.300');
    const chosen = getAll(el, '[data-at="6"]')[0]!;
    chosen.focus();
    for (const key of ['ArrowLeft', 'ArrowRight']) {
      await handlePress(el, chosen, key);
      expect(el.shadowRoot!.activeElement).toBe(chosen);
    }
    expect(el.value).toBe('03:00:00.300');
  });
});
