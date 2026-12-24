import { afterEach, describe, expect, it, vi } from 'vitest';
import { create } from './__fixtures__/proof.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

/** Records what the picker sends to its form, which happy-dom has no API for. */
async function getSent(props: Record<string, unknown>): Promise<unknown> {
  const el: WarDateTimePicker = await create({ name: 'stay' });
  const send = vi.fn();
  Object.defineProperty(el, 'internals', {
    value: { setFormValue: send, setValidity: () => undefined },
  });
  Object.assign(el, props);
  await el.updateComplete;
  const last = send.mock.calls.at(-1)?.[0] as unknown;
  return last instanceof FormData ? [...last.entries()] : last;
}

const stay = {
  selection: 'range',
  rangeValue: { start: '2024-03-10', end: '2024-03-12' },
};

describe('formFieldNaming of a range', () => {
  it('keeps the one start/end field without it', async () => {
    expect(await getSent(stay)).toBe('2024-03-10/2024-03-12');
  });

  it.each([
    ['brackets', 'stay[start]', 'stay[end]'],
    ['suffix', 'stay-start', 'stay-end'],
  ])('names two fields by %s', async (formFieldNaming, start, end) => {
    expect(await getSent({ ...stay, formFieldNaming })).toEqual([
      [start, '2024-03-10'],
      [end, '2024-03-12'],
    ]);
  });

  it('lets startName and endName name them', async () => {
    const props = { ...stay, formFieldNaming: 'brackets', startName: 'in' };
    expect(await getSent(props)).toEqual([
      ['in', '2024-03-10'],
      ['stay[end]', '2024-03-12'],
    ]);
  });
});

describe('the form field of a period', () => {
  it.each([
    ['week', 'week', '2024-W11'],
    ['quarter', 'quarter', '2024-Q1'],
    ['month', 'month', '2024-03'],
    ['year', 'year', '2024'],
  ])('is its text in %s mode', async (mode, valueFormat, text) => {
    const value = mode === 'week' ? '2024-W11' : '2024-03-11';
    expect(await getSent({ mode, valueFormat, value })).toBe(text);
  });
});
