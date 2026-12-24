import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

type Picker = WarDateTimePicker;

async function create(props: Record<string, unknown> = {}) {
  const el = new WarDateTimePicker();
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    viewDate: Date.UTC(2024, 2, 1),
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  if (props['display'] !== 'popup' && !props['inputMode'])
    await vi.waitFor(() => expect(getTabStop(el)).not.toBeNull());
  return el;
}
const getTabStop = (el: Picker) =>
  el.shadowRoot!.querySelector<HTMLElement>('[data-cell][tabindex="0"]')!;
const getFocusedDay = (el: Picker) => getTabStop(el).getAttribute('data-day');
const getSegment = (el: Picker, index: number) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-index="${index}"]`)!;
const getEvents = (el: Picker, name: string) => {
  const seen: Record<string, unknown>[] = [];
  el.addEventListener(`war-${name}`, (e) =>
    seen.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  return seen;
};
async function press(
  el: Picker,
  target: Element,
  key: string,
  init: KeyboardEventInit = {},
) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  await el.updateComplete;
  return event;
}
const type = async (el: Picker, text: string) => {
  for (const key of text) await press(el, getTabStop(el), key);
};

describe('DATE-A15-F02 focus()', () => {
  it('goes to the tab stop of an inline calendar', async () => {
    const el = await create();
    el.focus();
    expect(el.shadowRoot!.activeElement).toBe(getTabStop(el));
  });
});

describe('DATE-A15-F05 open and close from the keyboard', () => {
  it('closes with Alt+ArrowUp and says the keyboard did it', async () => {
    const el = await create({ display: 'popup' });
    const seen = getEvents(el, 'open-change');
    const input = el.shadowRoot!.querySelector<HTMLInputElement>('input')!;
    await press(el, input, 'ArrowDown', { altKey: true });
    await vi.waitFor(() =>
      expect(seen).toEqual([{ open: true, reason: 'keyboard' }]),
    );
    // Also on the first opening, while the panel is still loading.
    await vi.waitFor(() =>
      expect(el.shadowRoot!.activeElement).toBe(getTabStop(el)),
    );
    await press(el, getTabStop(el), 'ArrowUp', { altKey: true });
    await vi.waitFor(() =>
      expect(seen[1]).toEqual({ open: false, reason: 'keyboard' }),
    );
  });

  it('gives no reason for a change that no key made', async () => {
    const el = await create({ display: 'popup' });
    const seen = getEvents(el, 'open-change');
    el.show();
    await vi.waitFor(() => expect(seen).toEqual([{ open: true }]));
  });
});

describe('DATE-A15-F14 Home and End in segments', () => {
  it('focuses the first and the last segment', async () => {
    const el = await create({ inputMode: 'segments', display: 'popup' });
    await vi.waitFor(() => expect(getSegment(el, 0)).not.toBeNull());
    const all = el.shadowRoot!.querySelectorAll<HTMLElement>('[data-index]');
    const last = all[all.length - 1]!;
    getSegment(el, 0).focus();
    await press(el, getSegment(el, 0), 'End');
    await vi.waitFor(() => expect(el.shadowRoot!.activeElement).toBe(last));
    await press(el, last, 'Home');
    await vi.waitFor(() =>
      expect(el.shadowRoot!.activeElement).toBe(getSegment(el, 0)),
    );
  });
});

describe('DATE-A15-F15 the day after a month step', () => {
  it('is the last one the new month has', async () => {
    const el = await create({
      inputMode: 'segments',
      display: 'popup',
      segmentOverflow: 'clamp',
      value: '2024-01-31',
    });
    await vi.waitFor(() => expect(getSegment(el, 0)).not.toBeNull());
    const month = el.shadowRoot!.querySelector('[data-kind=month]')!;
    await press(el, month, 'ArrowUp');
    const read = (kind: string) =>
      el.shadowRoot!.querySelector(`[data-kind=${kind}]`)!.textContent.trim();
    await vi.waitFor(() =>
      expect([read('month'), read('day')]).toEqual(['02', '29']),
    );
  });
});

describe('DATE-A15-F17 type to jump', () => {
  it('matches names without accents', async () => {
    const el = await create({ typeToJump: true, lang: 'fr-FR' });
    await type(el, 'dec');
    expect(getFocusedDay(el)).toBe('2024-12-01');
  });

  it('cycles the months of a repeated letter', async () => {
    const el = await create({ typeToJump: true });
    await type(el, 'j');
    expect(getFocusedDay(el)).toBe('2024-01-01');
    await type(el, 'j');
    expect(getFocusedDay(el)).toBe('2024-06-01');
    await type(el, 'j');
    expect(getFocusedDay(el)).toBe('2024-07-01');
  });

  it('forgets the letters after typeAheadTimeout', async () => {
    const el = await create({ typeToJump: true, typeAheadTimeout: 100 });
    vi.useFakeTimers();
    await type(el, 'j');
    vi.advanceTimersByTime(101);
    await type(el, 'ma');
    expect(getFocusedDay(el)).toBe('2024-03-01');
  });

  it('uses Escape only to forget them', async () => {
    const el = await create({ typeToJump: true });
    await type(el, 'ju');
    const escape = await press(el, getTabStop(el), 'Escape');
    expect(escape.defaultPrevented).toBe(true);
    await type(el, 'a');
    expect(getFocusedDay(el)).toBe('2024-04-01');
  });

  it('does not go to a year outside the limits, and says so', async () => {
    const el = await create({ typeToJump: true, max: '2025-12-31' });
    const before = getFocusedDay(el);
    await type(el, '2030');
    expect(getFocusedDay(el)).toBe(before);
    await vi.waitFor(() =>
      expect(el.shadowRoot!.textContent).toContain('2030 is not available'),
    );
  });
});

describe('DATE-A15-F21 shortcut reference', () => {
  it('describes each command and leaves out the removed ones', async () => {
    const el = await create({
      platform: 'mac',
      keyBindings: { today: null, monthStart: ['Mod+Home'] },
    });
    const list = el.getShortcuts({ symbols: true });
    expect(list.some((s) => s.command === 'today')).toBe(false);
    expect(list.find((s) => s.command === 'monthStart')).toEqual({
      command: 'monthStart',
      keys: ['Mod+Home'],
      combos: ['⌘Home'],
      description: 'Start of the month',
      context: 'calendar',
    });
  });

  it('opens the help with ? and returns the focus with Escape', async () => {
    const el = await create({ shortcutHelp: true });
    await press(el, getTabStop(el), '?');
    const help =
      el.shadowRoot!.querySelector<HTMLDetailsElement>('[part=shortcuts]')!;
    expect(help.open).toBe(true);
    expect(help.querySelector('[role=dialog] h3')).not.toBeNull();
    await press(el, help.querySelector('summary')!, 'Escape');
    expect(help.open).toBe(false);
    expect(el.shadowRoot!.activeElement).toBe(getTabStop(el));
  });
});

describe('DATE-A15-F22 a range from the keyboard', () => {
  it('reports the start before any value', async () => {
    const el = await create({ selection: 'range' });
    const starts = getEvents(el, 'range-start');
    const changes = getEvents(el, 'value-change');
    await press(el, getTabStop(el), 'Enter');
    expect(starts).toEqual([{ start: getFocusedDay(el) }]);
    expect(changes).toEqual([]);
  });

  it('keeps the focus within maxRangeDays while the end is missing', async () => {
    const el = await create({ selection: 'range', maxRangeDays: 3 });
    await press(el, getTabStop(el), 'Enter');
    const start = getFocusedDay(el);
    await press(el, getTabStop(el), 'ArrowDown');
    // Three days, the start included: two days further and no more.
    const gap = Date.parse(getFocusedDay(el)!) - Date.parse(start!);
    expect(gap).toBe(2 * 86_400_000);
  });
});

describe('DATE-A15 an inner layer of the popup takes Escape first', () => {
  const open = async (props: Record<string, unknown>) => {
    const el = await create({ display: 'popup', ...props });
    el.show();
    await vi.waitFor(() => expect(getTabStop(el)).not.toBeNull());
    getTabStop(el).focus();
    return el;
  };

  it('keeps the popup while typed letters are forgotten', async () => {
    const el = await open({ typeToJump: true });
    await type(el, 'j');
    await press(el, getTabStop(el), 'Escape');
    expect(el.open).toBe(true);
    await press(el, getTabStop(el), 'Escape');
    expect(el.open).toBe(false);
  });

  it('keeps the popup while the shortcut help closes', async () => {
    const el = await open({ shortcutHelp: true });
    await press(el, getTabStop(el), '?');
    const help =
      el.shadowRoot!.querySelector<HTMLDetailsElement>('[part=shortcuts]')!;
    const summary = help.querySelector('summary')!;
    summary.focus();
    await press(el, summary, 'Escape');
    expect([help.open, el.open]).toEqual([false, true]);
  });

  it('keeps the popup while a layered range drops its start', async () => {
    const el = await open({ selection: 'range', escapeBehavior: 'layered' });
    await press(el, getTabStop(el), 'Enter');
    getTabStop(el).focus();
    await press(el, getTabStop(el), 'Escape');
    expect(el.open).toBe(true);
  });
});

describe('DATE-A15-F05 the reason does not outlive a key that changed nothing', () => {
  it('gives no reason to the close after Alt+ArrowDown on an open popup', async () => {
    const el = await create({ display: 'popup' });
    const seen = getEvents(el, 'open-change');
    const input = el.shadowRoot!.querySelector('input')!;
    el.show();
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    await press(el, input, 'ArrowDown', { altKey: true });
    document.body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, composed: true }),
    );
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    expect(seen[1]).toEqual({ open: false });
  });

  it('gives no reason to the close after a canceled Alt+ArrowUp', async () => {
    const el = await create({ display: 'popup' });
    const seen = getEvents(el, 'open-change');
    el.show();
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    const cancel = (event: Event) => event.preventDefault();
    el.addEventListener('war-before-close', cancel);
    await press(el, getTabStop(el), 'ArrowUp', { altKey: true });
    el.removeEventListener('war-before-close', cancel);
    el.hide();
    await vi.waitFor(() => expect(seen).toHaveLength(2));
    expect(seen[1]).toEqual({ open: false });
  });
});
