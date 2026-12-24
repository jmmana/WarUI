import { afterEach, describe, expect, it } from 'vitest';
import {
  createPicker,
  getAll,
  getColumn,
  getInput,
  getLabels,
  handleChoose,
  handlePress,
  handleType,
} from './__fixtures__/time-test-support.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const base = { showMilliseconds: true, value: '10:04:05.250' };

describe('DATE-A07-F05 milliseconds column', () => {
  it('lists 1000 / step entries padded to three digits, with seconds', async () => {
    const el = await createPicker({ ...base, millisecondStep: 50 });
    const column = getColumn(el, 'Milliseconds');
    expect(column).toHaveLength(20);
    expect(getLabels(column).slice(0, 2)).toEqual(['000', '050']);
    expect(getColumn(el, 'Seconds')).toHaveLength(60);
    expect(getInput(el).value).toBe('10:04:05.250');
  });
  it('stores a typed off-step value as typed', async () => {
    const el = await createPicker({ ...base, millisecondStep: 50 });
    await handleType(el, '10:04:05.237');
    expect(el.value).toBe('10:04:05.237');
    expect(el.getTime()!.milliseconds).toBe(237);
  });
  it('keeps the milliseconds when another column changes', async () => {
    const el = await createPicker({ ...base, millisecondStep: 50 });
    await handleChoose(el, 'Hours', '11');
    expect(el.value).toBe('11:04:05.250');
    await handleChoose(el, 'Seconds', '09');
    expect(el.value).toBe('11:04:09.250');
    await handleChoose(el, 'Milliseconds', '000');
    expect(el.value).toBe('11:04:09.000');
    await handleChoose(el, 'Minutes', '05');
    expect(el.value).toBe('11:05:00.000');
  });
  it('draws part of the 1000 entries and pages ten at a time', async () => {
    const el = await createPicker(base);
    const drawn = getColumn(el, 'Milliseconds');
    expect(drawn.length).toBeLessThan(100);
    expect(drawn[0]!.getAttribute('aria-setsize')).toBe('1000');
    const chosen = getAll(el, '[data-at="250"]')[0]!;
    await handlePress(el, chosen, 'PageDown');
    expect(el.value).toBe('10:04:05.260');
    await handlePress(el, getAll(el, '[data-at="260"]')[0]!, 'End');
    expect(el.value).toBe('10:04:05.999');
  });
  it('refuses a step that does not divide 1000', async () => {
    const el = await createPicker({ ...base, millisecondStep: 300 });
    expect(getColumn(el, 'Milliseconds')[0]!.getAttribute('aria-setsize')).toBe(
      '1000',
    );
  });
});
