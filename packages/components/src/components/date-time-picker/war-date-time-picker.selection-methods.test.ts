import { afterEach, describe, expect, it } from 'vitest';
import {
  create,
  getEvents,
  getSelectedCells,
  handleClick,
} from './__fixtures__/proof.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const getHeld = (el: WarDateTimePicker) =>
  (el.getValue() as Date | null)?.toISOString().slice(0, 10) ?? null;

const range = (start: string, end: string | null) => ({ start, end });

describe('select, deselect, toggle and clearSelection', () => {
  it('sets one date and emits its events with source api', async () => {
    const el = await create();
    const events = getEvents(el, 'value-change');
    expect(el.select('2024-03-05')).toBe(true);
    await el.updateComplete;
    expect(getHeld(el)).toBe('2024-03-05');
    expect(events).toHaveLength(1);
    expect(el.deselect('2024-03-06')).toBe(false);
    expect(el.deselect('2024-03-05')).toBe(true);
    expect(getHeld(el)).toBeNull();
    el.toggle('2024-03-07');
    expect(getHeld(el)).toBe('2024-03-07');
    el.toggle('2024-03-07');
    expect(getHeld(el)).toBeNull();
  });

  it('adds and removes days of a multiple selection, within its rules', async () => {
    const el = await create({
      selection: 'multiple',
      maxSelections: 2,
      disabledDates: ['2024-03-08'],
    });
    const events = getEvents(el, 'dates-change');
    expect(el.select('2024-03-08')).toBe(false);
    el.select(new Date(Date.UTC(2024, 2, 4, 12)));
    el.select('2024-03-05');
    expect(el.select('2024-03-06')).toBe(false);
    expect(el.selectedDates).toEqual(['2024-03-04', '2024-03-05']);
    expect(events.at(-1)!.source).toBe('api');
    el.toggle('2024-03-04');
    el.deselect('2024-03-05');
    expect(el.selectedDates).toEqual([]);
    el.select('2024-03-05');
    expect(el.clearSelection()).toBe(true);
    expect(el.selectedDates).toEqual([]);
  });

  it('takes a whole range or one end at a time', async () => {
    const el = await create({ selection: 'range' });
    const events = getEvents(el, 'range-change');
    expect(el.select({ start: '2024-03-04', end: '2024-03-08' })).toBe(true);
    await el.updateComplete;
    expect(el.rangeValue).toEqual(range('2024-03-04', '2024-03-08'));
    expect(getSelectedCells(el).length).toBeGreaterThan(1);
    expect(events.at(-1)).toMatchObject({ complete: true });
    el.select('2024-03-12');
    expect(el.rangeValue).toEqual(range('2024-03-12', null));
    el.select('2024-03-14');
    expect(el.rangeValue).toEqual(range('2024-03-12', '2024-03-14'));
    expect(el.deselect('2024-03-13')).toBe(false);
    expect(el.deselect('2024-03-14')).toBe(true);
    expect(el.rangeValue).toEqual(range('2024-03-12', null));
    el.toggle('2024-03-12');
    expect(el.rangeValue?.start ?? null).toBeNull();
  });

  it('refuses a range that crosses a disabled day', async () => {
    const el = await create({
      selection: 'range',
      disabledDates: ['2024-03-06'],
    });
    expect(el.select({ start: '2024-03-04', end: '2024-03-06' })).toBe(false);
    expect(el.rangeValue?.start ?? null).toBeNull();
  });

  it('selects the period holding a day', async () => {
    const el = await create({ mode: 'month' });
    expect(el.select('2024-05-14')).toBe(true);
    expect(getHeld(el)).toBe('2024-05-01');
    expect(el.clearSelection()).toBe(true);
    expect(getHeld(el)).toBeNull();
  });

  it('adds several months by any of their days', async () => {
    const el = await create({ mode: 'month', selection: 'multiple' });
    el.select('2024-05-14');
    el.select('2024-07-02');
    el.toggle('2024-05-30');
    expect(el.selectedDates).toEqual(['2024-07-01']);
  });

  it('keeps value events back when silent, and does nothing when locked', async () => {
    const el = await create({ selection: 'multiple' });
    const events = getEvents(el, 'dates-change');
    el.select('2024-03-04', { silent: true });
    expect(events).toHaveLength(0);
    el.select('2024-03-05');
    expect(events).toHaveLength(1);
    el.readonly = true;
    await el.updateComplete;
    expect(el.select('2024-03-06')).toBe(false);
    expect(el.clearSelection()).toBe(false);
  });

  it('silences the value event of the single value too', async () => {
    const el = await create();
    const events = getEvents(el, 'value-change');
    el.select('2024-03-04', { silent: true });
    el.clearSelection({ silent: true });
    expect(events).toHaveLength(0);
    el.select('2024-03-05');
    expect(events).toHaveLength(1);
  });

  it('still opens and closes the popup with toggle()', async () => {
    const el = new WarDateTimePicker();
    document.body.append(el);
    await el.updateComplete;
    el.toggle();
    expect(el.open).toBe(true);
    el.toggle();
    expect(el.open).toBe(false);
  });

  it('reads an event as no value, as a click handler passes it', async () => {
    const el = new WarDateTimePicker();
    document.body.append(el);
    await el.updateComplete;
    const click = el.toggle as (value: unknown) => unknown;
    click.call(el, new MouseEvent('click'));
    expect(el.open).toBe(true);
    click.call(el, new Event('keydown'));
    expect(el.open).toBe(false);
    expect(click.call(el, 42)).toBe(false);
  });
});

describe('modeSwitchPolicy', () => {
  it('changes nothing without a policy', async () => {
    const el = await create();
    const events = getEvents(el, 'selection-mode-change');
    el.select('2024-03-05');
    el.selection = 'multiple';
    await el.updateComplete;
    expect(el.selectedDates ?? []).toEqual([]);
    expect(events).toHaveLength(0);
  });

  it('converts single to range to multiple and back', async () => {
    const el = await create({ modeSwitchPolicy: 'convert' });
    const events = getEvents(el, 'selection-mode-change');
    el.select('2024-03-05');
    el.selection = 'range';
    await el.updateComplete;
    expect(el.rangeValue).toEqual(range('2024-03-05', '2024-03-05'));
    expect(el.getValue()).toBeNull();
    el.select({ start: '2024-03-04', end: '2024-03-06' });
    el.selection = 'multiple';
    await el.updateComplete;
    expect(el.selectedDates).toEqual([
      '2024-03-04',
      '2024-03-05',
      '2024-03-06',
    ]);
    expect(el.rangeValue?.start ?? null).toBeNull();
    el.selection = 'single';
    await el.updateComplete;
    expect(getHeld(el)).toBe('2024-03-04');
    expect(el.selectedDates).toEqual([]);
    expect(events.at(-1)).toMatchObject({
      selection: 'single',
      previousSelection: 'multiple',
      reason: 'switch',
      previousValue: ['2024-03-04', '2024-03-05', '2024-03-06'],
      value: expect.any(Date) as unknown,
    });
  });

  it('turns a month into its days and a day into its week', async () => {
    const el = await create({ mode: 'month', modeSwitchPolicy: 'convert' });
    el.select('2024-03-01');
    el.mode = 'date';
    el.selection = 'range';
    await el.updateComplete;
    expect(el.rangeValue).toEqual(range('2024-03-01', '2024-03-31'));
    el.selection = 'single';
    await el.updateComplete;
    el.mode = 'week';
    await el.updateComplete;
    expect(getHeld(el)).toBe('2024-02-26');
  });

  it('clears or keeps the first day as asked', async () => {
    const el = await create({
      selection: 'multiple',
      modeSwitchPolicy: 'keep-first',
    });
    el.select('2024-03-12');
    el.select('2024-03-07');
    el.selection = 'range';
    await el.updateComplete;
    expect(el.rangeValue).toEqual(range('2024-03-07', null));
    el.modeSwitchPolicy = 'clear';
    el.selection = 'single';
    await el.updateComplete;
    expect(getHeld(el)).toBeNull();
    expect(el.rangeValue?.start ?? null).toBeNull();
  });

  it('turns a range into the periods that hold it', async () => {
    const el = await create({
      selection: 'range',
      modeSwitchPolicy: 'convert',
    });
    el.select({ start: '2024-03-10', end: '2024-05-02' });
    el.mode = 'month';
    el.selection = 'multiple';
    await el.updateComplete;
    expect(el.selectedDates).toEqual([
      '2024-03-01',
      '2024-04-01',
      '2024-05-01',
    ]);
  });

  it('keeps the list a ctrl-click upgrade makes', async () => {
    const el = await create({
      modeSwitchPolicy: 'clear',
      allowModifierUpgrade: true,
      modifierSelection: true,
    });
    const events = getEvents(el, 'selection-mode-change');
    await handleClick(el, '2024-03-05');
    await handleClick(el, '2024-03-07', { ctrlKey: true });
    expect(el.selectedDates).toEqual(['2024-03-05', '2024-03-07']);
    expect(events.map((e) => e.reason)).toEqual(['modifier']);
  });
});
