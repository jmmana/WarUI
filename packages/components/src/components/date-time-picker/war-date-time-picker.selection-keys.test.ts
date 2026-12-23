import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
  setDevMode(false);
});

async function create(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-date-time-picker');
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    viewDate: Date.UTC(2024, 2, 1),
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelector('[data-cell]')).not.toBeNull(),
  );
  return el;
}
const getCell = (el: WarDateTimePicker, day: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${day}"]`)!;
const handlePick = async (el: WarDateTimePicker, day: string) => {
  getCell(el, day).click();
  await el.updateComplete;
};
const isOff = (el: WarDateTimePicker, day: string) =>
  getCell(el, day).getAttribute('aria-disabled') === 'true' ||
  getCell(el, day).hasAttribute('disabled');
const getEvents = (el: WarDateTimePicker, name: string) => {
  const seen: Record<string, unknown>[] = [];
  el.addEventListener(`war-${name}`, (e) =>
    seen.push((e as CustomEvent).detail),
  );
  return seen;
};
const handlePress = async (
  el: WarDateTimePicker,
  key: string,
  init: KeyboardEventInit = {},
) => {
  el.shadowRoot!.querySelector('[data-cell][tabindex="0"]')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await el.updateComplete;
};
const getFocused = (el: WarDateTimePicker) =>
  el
    .shadowRoot!.querySelector('[data-cell][tabindex="0"]')!
    .getAttribute('data-day');

describe('DATE-A05-F09 range length in days', () => {
  it('disables the ends that break the limits once a start is picked', async () => {
    const el = await create({
      selection: 'range',
      minRangeDays: 2,
      maxRangeDays: 4,
    });
    expect(isOff(el, '2024-03-10')).toBe(false);
    await handlePick(el, '2024-03-10');
    expect(isOff(el, '2024-03-10')).toBe(true);
    expect(isOff(el, '2024-03-13')).toBe(false);
    expect(isOff(el, '2024-03-14')).toBe(true);
    await handlePick(el, '2024-03-14');
    expect(el.rangeValue?.end).toBeNull();
    await handlePick(el, '2024-03-11');
    expect(el.rangeValue?.end).toBe('2024-03-11');
  });
  it('counts nights with rangeInclusive false', async () => {
    const el = await create({
      selection: 'range',
      maxRangeDays: 3,
      rangeInclusive: false,
    });
    await handlePick(el, '2024-03-10');
    expect(isOff(el, '2024-03-13')).toBe(false);
    expect(isOff(el, '2024-03-14')).toBe(true);
  });
});

describe('DATE-A05-F10 ranges across disabled days', () => {
  const base = { selection: 'range', disabledDates: ['2024-03-15'] };
  it('allows and reports them', async () => {
    const el = await create({ ...base, rangeDisabledPolicy: 'allow' });
    const seen = getEvents(el, 'range-change');
    await handlePick(el, '2024-03-10');
    await handlePick(el, '2024-03-20');
    expect(el.rangeValue?.end).toBe('2024-03-20');
    expect(seen.at(-1)!['disabledDates']).toEqual(['2024-03-15']);
    expect(isOff(el, '2024-03-15')).toBe(true);
  });
  it('blocks the ends beyond the first one', async () => {
    const el = await create({ ...base, rangeDisabledPolicy: 'block' });
    await handlePick(el, '2024-03-10');
    expect(isOff(el, '2024-03-14')).toBe(false);
    expect(isOff(el, '2024-03-16')).toBe(true);
  });
  it('truncates and says so', async () => {
    const el = await create({ ...base, rangeDisabledPolicy: 'truncate' });
    const seen = getEvents(el, 'range-adjusted');
    await handlePick(el, '2024-03-10');
    await handlePick(el, '2024-03-20');
    expect(el.rangeValue).toEqual({ start: '2024-03-10', end: '2024-03-14' });
    expect(seen[0]).toMatchObject({ end: '2024-03-14' });
  });
});

describe('DATE-A05-F22 several periods', () => {
  it('keeps sorted periods, extends with Shift and stops at the maximum', async () => {
    const el = await create({
      mode: 'month',
      periodMultiple: true,
      maxSelections: 3,
      modifierSelection: true,
      viewDate: Date.UTC(2024, 0, 1),
    });
    expect(el.selection).toBe('multiple');
    const cells = () => [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>('[data-cell]'),
    ];
    const handleMonth = async (at: number, shiftKey = false) => {
      cells()[at]!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, composed: true, shiftKey }),
      );
      await el.updateComplete;
    };
    const months = () => el.getSelectedDates().map((d) => d.slice(5, 7));
    await handleMonth(5);
    await handleMonth(2);
    expect(months()).toEqual(['03', '06']);
    await handleMonth(8, true);
    expect(months()).toEqual(['03', '04', '06']);
  });
});

describe('DATE-A15-F24 key commands', () => {
  it('runs before the change with both days, and can cancel or redirect', async () => {
    const seen: unknown[] = [];
    let mode: 'log' | 'block' | 'redirect' = 'log';
    const el = await create({
      onKeyCommand: (e: {
        command: string;
        fromDate: string;
        toDate: string;
        preventDefault(): void;
        setTarget(d: string): void;
      }) => {
        seen.push([e.command, e.fromDate, e.toDate]);
        if (mode === 'block') e.preventDefault();
        if (mode === 'redirect') e.setTarget('2024-03-18');
      },
    });
    const start = getFocused(el)!;
    await handlePress(el, 'Home');
    await handlePress(el, 'q');
    expect(seen).toHaveLength(1);
    mode = 'block';
    const before = getFocused(el);
    await handlePress(el, 'PageDown');
    expect(getFocused(el)).toBe(before);
    mode = 'redirect';
    await handlePress(el, 'ArrowRight');
    expect(getFocused(el)).toBe('2024-03-18');
    expect(start).toBeTruthy();
  });
  it('goes on when the handler throws', async () => {
    const el = await create({
      onKeyCommand: () => {
        throw new Error('no');
      },
    });
    const before = getFocused(el);
    await handlePress(el, 'ArrowRight');
    expect(getFocused(el)).not.toBe(before);
  });
});

describe('DATE-A15-F20 keymap validation', () => {
  it('lists duplicate, reserved, essential and malformed bindings', async () => {
    const el = await create({ platform: 'windows' });
    const types = el
      .validateKeyBindings({
        today: ['Enter'],
        clear: ['Ctrl+Shift+PageUp'],
        monthStart: ['Shift+Ctrl+PageUp'],
        monthEnd: ['Tab'],
        nextDay: [],
        weekEnd: ['Hyper+x'],
      })
      .map((i) => `${i.type}:${i.command}`);
    expect(types).toEqual(
      expect.arrayContaining([
        'duplicate:today',
        'essential-removed:nextDay',
        'reserved:monthEnd',
        'malformed:weekEnd',
      ]),
    );
    expect(types.filter((t) => t.startsWith('duplicate'))).toHaveLength(2);
  });
  it('warns once per configuration in development only', async () => {
    const seen: unknown[] = [];
    const onKeyBindingWarning = (issue: unknown) => seen.push(issue);
    const el = await create({
      onKeyBindingWarning,
      keyBindings: { monthEnd: ['Tab'] },
    });
    expect(seen).toHaveLength(0);
    setDevMode(true);
    el.keyBindings = { monthEnd: ['F5'] };
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(seen).toHaveLength(1);
  });
});

describe('DATE-A15 F09, F19 and F26 key names', () => {
  it('takes Mod for the Command key on macOS only', async () => {
    const el = await create({
      platform: 'mac',
      keyBindings: { today: ['Mod+j'], clear: null },
    });
    const before = getFocused(el);
    await handlePress(el, 'j', { ctrlKey: true });
    expect(getFocused(el)).toBe(before);
    await handlePress(el, 'j', { metaKey: true });
    expect(getFocused(el)).not.toBe(before);
    await handlePress(el, 'Delete');
  });
  it('ignores keys of an input method', async () => {
    const el = await create();
    const before = getFocused(el);
    await handlePress(el, 'ArrowRight', { keyCode: 229 });
    expect(getFocused(el)).toBe(before);
  });
});
