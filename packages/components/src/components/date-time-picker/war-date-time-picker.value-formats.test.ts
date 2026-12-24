import { afterEach, describe, expect, it } from 'vitest';
import { create, handleClick, getSelectedCells } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const local = new Date(2024, 2, 15);

describe('valueFormat of a single date', () => {
  it.each([
    ['iso', '2024-03-15'],
    ['date', local],
    ['timestamp', local.getTime()],
    ['dd/MM/yyyy', '15/03/2024'],
  ])('emits %s', async (valueFormat, expected) => {
    const el = await create({
      valueFormat,
      timeZone: undefined,
      viewDate: Date.UTC(2024, 2, 15),
    });
    await handleClick(el, '2024-03-15');
    expect(el.getValue()).toEqual(expected);
  });

  it.each([
    ['iso', '2024-03-15'],
    ['date', local],
    ['timestamp', local.getTime()],
  ])('reads a value given as %s', async (valueFormat, value) => {
    const el = await create({
      valueFormat,
      value,
      timeZone: undefined,
      viewDate: Date.UTC(2024, 2, 15),
    });
    expect(el.getValue()).toEqual(value);
    expect(getSelectedCells(el)).toHaveLength(1);
  });

  it.each(['iso', 'date', 'timestamp'])(
    'is null with nothing picked: %s',
    async (valueFormat) => {
      const el = await create({ valueFormat });
      expect(el.getValue()).toBeNull();
    },
  );
});

describe('the value of several dates', () => {
  const selection = 'multiple';

  it('is an empty list, then sorted and free of repeats', async () => {
    const el = await create({ selection });
    expect(el.getValue()).toEqual([]);
    el.setSelectedDates(['2024-03-20', '2024-03-02', '2024-03-20']);
    expect(el.getValue()).toEqual(['2024-03-02', '2024-03-20']);
  });

  it('keeps the order of picking when asked', async () => {
    const el = await create({ selection, selectionOrder: 'pick-order' });
    await handleClick(el, '2024-03-20');
    await handleClick(el, '2024-03-02');
    expect(el.getValue()).toEqual(['2024-03-20', '2024-03-02']);
  });

  it.each([
    ['date', local],
    ['timestamp', local.getTime()],
    ['dd/MM/yyyy', '15/03/2024'],
  ])('writes each one as %s', async (valueFormat, expected) => {
    const el = await create({ selection, valueFormat });
    el.setSelectedDates(['2024-03-15']);
    expect(el.getValue()).toEqual([expected]);
  });
});
