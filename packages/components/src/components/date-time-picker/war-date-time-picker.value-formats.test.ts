import { afterEach, describe, expect, it, vi } from 'vitest';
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

const zones = [undefined, 'UTC', 'America/New_York', 'Asia/Tokyo'];
const machines = ['Europe/Madrid', 'America/Santiago'];

describe('date and timestamp are midnight on this machine', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const cases = machines.flatMap((machine) =>
    zones.map((timeZone) => [machine, timeZone] as const),
  );

  it.each(cases)(
    'on a %s machine with timeZone %s, one date or several',
    async (machine, timeZone) => {
      vi.stubEnv('TZ', machine);
      const viewDate = Date.UTC(2024, 2, 15);
      const midnight = new Date(2024, 2, 15);
      for (const valueFormat of ['date', 'timestamp'] as const) {
        const expected = valueFormat === 'date' ? midnight : midnight.getTime();
        const one = await create({ valueFormat, timeZone, viewDate });
        await handleClick(one, '2024-03-15');
        expect(one.getValue()).toEqual(expected);
        const back = await create({
          valueFormat,
          timeZone,
          viewDate,
          value: expected,
        });
        expect(back.getValue()).toEqual(expected);
        expect(getSelectedCells(back)[0]!.dataset['day']).toBe('2024-03-15');
        const several = await create({
          valueFormat,
          timeZone,
          viewDate,
          selection: 'multiple',
        });
        several.setSelectedDates(['2024-03-15']);
        expect(several.getValue()).toEqual([expected]);
        document.body.innerHTML = '';
      }
    },
  );

  it.each(zones)(
    'keeps the day whose midnight does not exist, timeZone %s',
    async (timeZone) => {
      // Santiago moves its clocks from 00:00 to 01:00 on this day.
      vi.stubEnv('TZ', 'America/Santiago');
      const viewDate = Date.UTC(2024, 8, 15);
      const el = await create({ valueFormat: 'date', timeZone, viewDate });
      await handleClick(el, '2024-09-08');
      const value = el.getValue() as Date;
      expect([value.getDate(), value.getHours()]).toEqual([8, 1]);
    },
  );

  it.each(zones)('keeps a year before 1000, timeZone %s', async (timeZone) => {
    const early = new Date(2000, 0, 1);
    early.setFullYear(987, 2, 15);
    const viewDate = new Date(Date.UTC(2000, 2, 15)).setUTCFullYear(987);
    const el = await create({
      valueFormat: 'date',
      timeZone,
      viewDate,
      value: early,
    });
    expect(el.getValue()).toEqual(early);
    const several = await create({
      valueFormat: 'iso',
      timeZone,
      viewDate,
      selection: 'multiple',
    });
    several.setSelectedDates(['0987-03-15']);
    expect(several.getValue()).toEqual(['0987-03-15']);
  });
});
