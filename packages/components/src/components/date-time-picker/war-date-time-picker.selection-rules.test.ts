import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, getCell, getEvents, handleClick } from './__fixtures__/proof.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const getHeld = (el: WarDateTimePicker) =>
  (el.getValue() as Date | null)?.toISOString().slice(0, 10) ?? null;

const getStart = (el: WarDateTimePicker) => el.rangeValue?.start ?? null;

/** Changes properties and waits for the switch to be drawn. */
async function update(
  el: WarDateTimePicker,
  props: Record<string, unknown>,
): Promise<void> {
  Object.assign(el, props);
  await el.updateComplete;
}

describe('the source of a change made by a method', () => {
  it.each(['deselect', 'toggle', 'clearSelection'] as const)(
    'is api when %s empties the single value',
    async (method) => {
      const el = await create();
      el.select('2024-03-05');
      const events = getEvents(el, 'value-change');
      if (method === 'clearSelection') el.clearSelection();
      else el[method]('2024-03-05');
      expect(el.getValue()).toBeNull();
      expect(events.map((e) => e.source)).toEqual(['api']);
    },
  );

  it('leaves clear() saying clear', async () => {
    const el = await create();
    el.select('2024-03-05');
    const events = getEvents(el, 'value-change');
    el.clear();
    expect(events.map((e) => e.source)).toEqual(['clear']);
  });

  it('is on war-range-change too', async () => {
    const el = await create({ selection: 'range' });
    const events = getEvents(el, 'range-change');
    el.select({ start: '2024-03-04', end: '2024-03-08' });
    el.clearSelection();
    expect(events.map((e) => e.source)).toEqual(['api', 'api']);
    await handleClick(el, '2024-03-11');
    expect(events.at(-1)).not.toHaveProperty('source');
  });
});

describe('a method called from a listener of another', () => {
  it('leaves the outer call silent and api', async () => {
    const el = await create({ selection: 'range' });
    const values = getEvents(el, 'range-change');
    const own = el as unknown as { emit: unknown };
    let isNested = false;
    el.addEventListener('war-before-selection-change', () => {
      if (isNested) return;
      isNested = true;
      el.deselect('2024-03-20');
    });
    el.select({ start: '2024-03-04', end: '2024-03-08' }, { silent: true });
    expect(isNested).toBe(true);
    expect(values).toHaveLength(0);
    expect(Object.hasOwn(own, 'emit')).toBe(false);
  });
});

describe('the veto of war-before-selection-change', () => {
  const refuse = (el: WarDateTimePicker) =>
    el.addEventListener('war-before-selection-change', (e) =>
      e.preventDefault(),
    );

  it('holds for a deselect of a day', async () => {
    const el = await create();
    el.select('2024-03-05');
    refuse(el);
    expect(el.deselect('2024-03-05')).toBe(false);
    expect(el.toggle('2024-03-05')).toBe(false);
    expect(getHeld(el)).toBe('2024-03-05');
  });

  it('does not hold back emptying, like the clear button', async () => {
    const el = await create({ selection: 'range' });
    el.select({ start: '2024-03-04', end: '2024-03-08' });
    refuse(el);
    expect(el.deselect('2024-03-08')).toBe(true);
    expect(el.clearSelection()).toBe(true);
    expect(getStart(el)).toBeNull();
  });
});

describe('a range given to select()', () => {
  it('is refused over a disabled day, as picking it is', async () => {
    const el = await create({
      selection: 'range',
      disabledDates: ['2024-03-06'],
    });
    expect(el.select({ start: '2024-03-04', end: '2024-03-08' })).toBe(false);
    expect(getStart(el)).toBeNull();
  });

  it('says false when before-commit keeps the old one', async () => {
    const el = await create({ selection: 'range' });
    el.addEventListener('war-before-commit', (e) => e.preventDefault());
    expect(el.select({ start: '2024-03-04', end: '2024-03-08' })).toBe(false);
  });
});

describe('the rules in a mode switch', () => {
  const policies = ['convert', 'keep-first'];

  it.each(policies)('%s leaves a disabled day out', async (policy) => {
    const el = await create({ selection: 'range', modeSwitchPolicy: policy });
    el.select({ start: '2024-03-05', end: '2024-03-08' });
    el.disabledDates = ['2024-03-05'];
    await update(el, { selection: 'single' });
    expect(el.getValue()).toBeNull();
  });

  it('does not let an older value of the model come back', async () => {
    const el = await create();
    el.select('2024-03-20');
    // Without a policy the single value stays in the model.
    await update(el, { selection: 'range' });
    el.select({ start: '2024-03-05', end: '2024-03-08' });
    await update(el, {
      modeSwitchPolicy: 'convert',
      disabledDates: ['2024-03-05'],
    });
    await update(el, { selection: 'single' });
    expect(el.getValue()).toBeNull();
  });

  it.each([
    { disabledDates: ['2024-03-06'] },
    { maxRangeDays: 2 },
    { noSameDay: true },
  ])('gives an empty range for %o', async (rule) => {
    const el = await create({
      selection: 'multiple',
      modeSwitchPolicy: 'convert',
    });
    el.select('2024-03-04');
    if (!('noSameDay' in rule)) el.select('2024-03-08');
    await update(el, rule);
    await update(el, { selection: 'range' });
    expect(getStart(el)).toBeNull();
  });
});

describe('the announcement of a switch', () => {
  it.each([
    ['en-US', 'Selection mode: date range'],
    ['es-ES', 'Modo de selección: rango de fechas'],
  ])('speaks %s', async (lang, message) => {
    await import('./locales/es.js');
    const el = await create({
      lang,
      locale: lang,
      announce: true,
      modeSwitchPolicy: 'convert',
    });
    await update(el, { selection: 'range' });
    const live = () => el.shadowRoot!.querySelector('[part=live]')!.textContent;
    expect(live().trim()).toBe(message);
  });
});

describe('the focus in a switch', () => {
  const getFocused = (el: WarDateTimePicker) =>
    el.shadowRoot!.activeElement?.getAttribute('data-day');

  it('moves to the equivalent cell when it was in the grid', async () => {
    const el = await create({ selection: 'range', modeSwitchPolicy: 'convert' });
    el.select({ start: '2024-03-10', end: '2024-03-20' });
    await el.updateComplete;
    getCell(el, '2024-03-15').focus();
    await update(el, { selection: 'single' });
    await vi.waitFor(() => expect(getFocused(el)).toBe('2024-03-10'));
  });

  it('is not taken from outside the grid', async () => {
    const el = await create({ modeSwitchPolicy: 'convert' });
    el.select('2024-03-10');
    const outside = document.body.appendChild(document.createElement('button'));
    outside.focus();
    await update(el, { selection: 'range' });
    expect(document.activeElement).toBe(outside);
  });
});

describe('a refused call', () => {
  it('keeps the text being typed', async () => {
    const el = await create({ disabledDates: ['2024-03-05'] });
    const host = el as unknown as { editing: string | undefined };
    host.editing = '12/';
    expect(el.select('2024-03-05')).toBe(false);
    expect(el.deselect('2024-03-07')).toBe(false);
    expect(el.clearSelection()).toBe(false);
    expect(host.editing).toBe('12/');
    el.select('2024-03-07');
    expect(host.editing).toBeUndefined();
  });
});
