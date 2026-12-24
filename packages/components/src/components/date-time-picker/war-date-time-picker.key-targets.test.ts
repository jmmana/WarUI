import { afterEach, describe, expect, it, vi } from 'vitest';
import { DATE_KEYMAP } from './keymap.js';
import type { WarDateTimePickerCommand } from './keymap.js';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Props = Record<string, unknown>;

async function create(props: Props) {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    lang: 'en-US',
    display: 'inline',
    timeZone: 'UTC',
    platform: 'windows',
    firstDayOfWeek: 1,
    viewDate: Date.UTC(2024, 2, 13),
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelector('[data-cell][tabindex="0"]')).not.toBeNull(),
  );
  return el;
}

const getDay = (el: WarDateTimePicker) => el.focusedDate.toISOString().slice(0, 10);

async function handlePress(el: WarDateTimePicker, chord: string) {
  const parts = chord.split('+');
  const key = parts.pop()!;
  el.shadowRoot!.querySelector('[data-cell][tabindex="0"]')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: key === 'Space' ? ' ' : key,
      ctrlKey: parts.includes('Ctrl'),
      shiftKey: parts.includes('Shift'),
      metaKey: parts.includes('Meta'),
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await el.updateComplete;
}

/** What `toDate` said and where the focus went, for one command. */
async function handleCommand(props: Props, command: WarDateTimePickerCommand) {
  const seen: string[] = [];
  const el = await create({
    ...props,
    onKeyCommand: (e: { toDate: string }) => seen.push(e.toDate),
  });
  await handlePress(el, DATE_KEYMAP[command][0]);
  const result = { command, toDate: seen[0], focused: getDay(el) };
  el.remove();
  return result;
}

const SETUPS: Record<string, Props> = {
  day: { mode: 'date' },
  month: { mode: 'month' },
  quarter: { mode: 'quarter' },
  year: { mode: 'year' },
  decade: { mode: 'year', startView: 'decade' },
  'disabled days skipped': {
    mode: 'date',
    skipDisabledOnArrow: true,
    disabledDates: ['2024-03-12', '2024-03-14', '2024-03-15'],
  },
  'period arrows': { mode: 'date', selection: 'range', rangeGranularity: 'week' },
  'Shift extension': { mode: 'date', selection: 'range', shiftExtend: true },
  'several dates': { mode: 'date', selection: 'multiple', modifierSelection: true },
  'at the limits': { mode: 'date', min: '2024-03-13', max: '2024-03-14' },
};

describe.each(['ltr', 'rtl'])('DATE-A15-F24 toDate, %s', (dir) => {
  it.each(Object.keys(SETUPS))('is the day each command focuses: %s', async (name) => {
    const results = [];
    for (const command of Object.keys(DATE_KEYMAP) as WarDateTimePickerCommand[])
      results.push(await handleCommand({ ...SETUPS[name], dir }, command));
    expect(results.filter((r) => r.toDate !== r.focused)).toEqual([]);
  });
});

describe('DATE-A15-F24 redirect', () => {
  it.each([
    ['ltr', 'ArrowRight', '2024-03-18'],
    ['rtl', 'ArrowRight', '2024-03-12'],
  ])('skips on the way the command goes, %s', async (dir, key, day) => {
    const el = await create({
      mode: 'date',
      dir,
      skipDisabledOnArrow: true,
      disabledDates: ['2024-03-15', '2024-03-16', '2024-03-17'],
      onKeyCommand: (e: { setTarget(d: string): void }) =>
        e.setTarget(dir === 'ltr' ? '2024-03-15' : '2024-03-17'),
    });
    await handlePress(el, key);
    expect(getDay(el)).toBe(dir === 'ltr' ? day : '2024-03-14');
  });
});

describe('DATE-A05-F22 periodMultiple', () => {
  it('acts as several periods without writing selection, and stops when off', async () => {
    const el = await create({ mode: 'month', periodMultiple: true });
    const handleMonth = async (at: number) => {
      el.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]')[at]!.click();
      await el.updateComplete;
    };
    await handleMonth(1);
    await handleMonth(3);
    expect(el.selection).toBeUndefined();
    expect(el.getSelectedDates()).toHaveLength(2);
    el.periodMultiple = false;
    await el.updateComplete;
    await handleMonth(5);
    expect(el.selection).toBeUndefined();
    expect(el.shadowRoot!.querySelectorAll('[data-cell][aria-selected="true"]')).toHaveLength(1);
  });
});
