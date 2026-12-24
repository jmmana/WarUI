import { afterEach, describe, expect, it } from 'vitest';
import {
  createPicker,
  getAll,
  getColumn,
  getInput,
  handlePress,
} from './__fixtures__/time-test-support.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const segment = (el: WarDatePicker, kind: string) =>
  getAll(el, `[data-kind="${kind}"]`)[0]!;
const status = (el: WarDatePicker) =>
  getAll(el, '[part=time] [role=status]')[0]!.textContent.trim();

describe('accessibility of the time modes', () => {
  it('is a combobox only in the time modes', async () => {
    const el = await createPicker();
    expect(getInput(el).getAttribute('role')).toBe('combobox');
    expect(getInput(el).getAttribute('aria-haspopup')).toBe('dialog');
    expect(getInput(el).getAttribute('aria-expanded')).toBe('true');
    el.mode = 'date';
    await el.updateComplete;
    expect(getInput(el).hasAttribute('role')).toBe(false);
  });
  it('takes a Date and keeps its day', async () => {
    const el = await createPicker({
      value: new Date(2024, 2, 15, 9, 30) as unknown as string,
    });
    await el.updateComplete;
    expect(getInput(el).value).toBe('09:30');
    getColumn(el, 'Hours')[11]!.click();
    expect(el.value).toBe('2024-03-15T11:30');
  });
  it('announces the value and names steps, Now, disabled entries and bounds', async () => {
    const el = await createPicker({
      minuteStep: 15,
      showNowButton: true,
      minTime: '08:00',
      disabledReason: 'Closed',
    });
    getColumn(el, 'Hours')[10]!.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(status(el)).toBe('10:00, selected');
    expect(getAll(el, '[aria-label="Minutes, 15 minute steps"]')).toHaveLength(
      1,
    );
    expect(getAll(el, '[part=now]')[0]!.getAttribute('aria-label')).toBe(
      'Set to current time',
    );
    const early = getColumn(el, 'Hours')[7]!;
    expect(early.getAttribute('aria-disabled')).toBe('true');
    expect(early.getAttribute('aria-description')).toBe('Closed');
    expect(
      getColumn(el, 'Hours')[0]!.parentElement!.getAttribute(
        'aria-describedby',
      ),
    ).toBe('time-bounds');
    expect(getAll(el, '#time-bounds')[0]!.textContent).toContain('08:00');
  });
  it('picks AM or PM by letter and says when digits name a disabled time', async () => {
    const el = await createPicker({ hourCycle: 'h12', value: '09:00' });
    const am = getColumn(el, 'AM')[0]!;
    am.focus();
    await handlePress(el, am, 'p');
    expect(el.value).toBe('21:00');
    el.minTime = '20:00';
    await el.updateComplete;
    const hour = getColumn(el, 'Hours').find((b) => !b.disabled)!;
    hour.focus();
    await handlePress(el, hour, '2');
    expect(status(el)).toBe('This date is not available.');
  });
  it('edits each part as a spin button', async () => {
    const el = await createPicker({
      hourCycle: 'h12',
      value: '19:45',
      segmentEditing: true,
      minuteStep: 5,
    });
    await el.updateComplete;
    const minute = () => segment(el, 'minute');
    expect(minute().getAttribute('role')).toBe('spinbutton');
    expect(minute().getAttribute('aria-valuenow')).toBe('45');
    expect(minute().getAttribute('aria-valuemax')).toBe('59');
    await handlePress(el, minute(), 'ArrowUp');
    expect(el.value).toBe('19:50');
    await handlePress(el, segment(el, 'hour'), 'ArrowDown');
    expect(el.value).toBe('18:50');
    await handlePress(el, segment(el, 'hour'), '9');
    await handlePress(el, segment(el, 'minute'), '3');
    await handlePress(el, segment(el, 'minute'), '0');
    await handlePress(el, segment(el, 'period'), 'a');
    expect(el.value).toBe('09:30');
  });
});
