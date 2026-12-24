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
const escape = (el: Picker) => press(el, getTabStop(el), 'Escape');
const getParentKeys = (el: Picker) => {
  const seen: string[] = [];
  document.body.addEventListener('keydown', (e) => seen.push(e.key), {
    signal: controller.signal,
  });
  void el;
  return seen;
};
let controller = new AbortController();
afterEach(() => {
  controller.abort();
  controller = new AbortController();
});

async function open(props: Record<string, unknown> = {}) {
  const el = await create({ display: 'popup', ...props });
  const seen = getEvents(el, 'open-change');
  el.show();
  await vi.waitFor(() => expect(getTabStop(el)).not.toBeNull());
  await vi.waitFor(() => expect(seen).toHaveLength(1));
  return { el, seen };
}

const NOON = Date.UTC(2024, 2, 15, 12);

describe('DATE-A15-F04 Escape with keyboardPattern="apg"', () => {
  it('closes the popup, says why and keeps the key from the page', async () => {
    const { el, seen } = await open({ keyboardPattern: 'apg' });
    const parent = getParentKeys(el);
    const event = await escape(el);
    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() =>
      expect(seen[1]).toEqual({ open: false, reason: 'escape' }),
    );
    expect(parent).toEqual([]);
  });

  it('leaves Escape to the page while the popup is closed', async () => {
    const el = await create({ display: 'popup', keyboardPattern: 'apg' });
    const parent = getParentKeys(el);
    const input = el.shadowRoot!.querySelector('input')!;
    const event = await press(el, input, 'Escape');
    expect(event.defaultPrevented).toBe(false);
    expect(parent).toEqual(['Escape']);
  });

  it('lets the key go on without the option, as before', async () => {
    const { el } = await open();
    const parent = getParentKeys(el);
    await escape(el);
    expect(parent).toEqual(['Escape']);
  });
});

describe('DATE-A15-F10 disabledFocusPolicy', () => {
  const blocked = { disabledDates: ['2024-03-16', '2024-03-17'] };
  const at = async (props: Record<string, unknown>) => {
    const el = await create({
      value: '2024-03-15',
      viewDate: NOON,
      ...blocked,
      ...props,
    });
    expect(getFocusedDay(el)).toBe('2024-03-15');
    return el;
  };

  it('skip goes past disabled days with every arrow', async () => {
    const el = await at({ disabledFocusPolicy: 'skip' });
    await press(el, getTabStop(el), 'ArrowRight');
    expect(getFocusedDay(el)).toBe('2024-03-18');
    await press(el, getTabStop(el), 'ArrowLeft');
    expect(getFocusedDay(el)).toBe('2024-03-15');
    const down = await at({
      disabledFocusPolicy: 'skip',
      disabledDates: ['2024-03-22'],
    });
    await press(down, getTabStop(down), 'ArrowDown');
    expect(getFocusedDay(down)).toBe('2024-03-23');
  });

  it('stays and says so when no enabled day is that way', async () => {
    const el = await at({
      disabledFocusPolicy: 'skip',
      announce: true,
      max: '2024-03-17',
    });
    await press(el, getTabStop(el), 'ArrowRight');
    expect(getFocusedDay(el)).toBe('2024-03-15');
    expect(el.shadowRoot!.textContent).toContain('No available date');
  });

  it('focusable rests on a disabled day and says it is unavailable', async () => {
    const el = await at({
      disabledFocusPolicy: 'focusable',
      skipDisabledOnArrow: true,
      announce: true,
    });
    await press(el, getTabStop(el), 'ArrowRight');
    expect(getFocusedDay(el)).toBe('2024-03-16');
    expect(getTabStop(el).getAttribute('aria-disabled')).toBe('true');
    expect(el.shadowRoot!.textContent).toContain('Unavailable');
  });
});

describe('DATE-A15-F16 views with keyboardPattern="apg"', () => {
  it('steps up with Ctrl+ArrowUp and down with Escape, then closes', async () => {
    const { el, seen } = await open({ keyboardPattern: 'apg' });
    const views = getEvents(el, 'view-change');
    await press(el, getTabStop(el), 'ArrowUp', { ctrlKey: true });
    await vi.waitFor(() => expect(views[0]?.['view']).toBe('month'));
    await escape(el);
    expect(views[1]?.['view']).toBe('day');
    expect(el.open).toBe(true);
    await escape(el);
    await vi.waitFor(() => expect(seen).toHaveLength(2));
  });
});

describe('DATE-A15-F18 today with keyboardPattern="apg"', () => {
  it('moves the focus and selects nothing', async () => {
    const el = await create({
      keyboardPattern: 'apg',
      now: () => Date.UTC(2024, 2, 21, 12),
    });
    const changes = getEvents(el, 'value-change');
    await press(el, getTabStop(el), 't');
    await vi.waitFor(() => expect(getFocusedDay(el)).toBe('2024-03-21'));
    expect(el.value).toBeFalsy();
    expect(changes).toEqual([]);
  });
});

describe('DATE-A15-F23 announcements with keyboardPattern="apg"', () => {
  it('says nothing for a day in the same month, and the new month', async () => {
    const el = await create({
      keyboardPattern: 'apg',
      announce: true,
      value: '2024-03-15',
      viewDate: NOON,
    });
    const live = () =>
      el.shadowRoot!.querySelector('[part=live]')!.textContent.trim();
    await press(el, getTabStop(el), 'ArrowRight');
    expect(live()).toBe('');
    await press(el, getTabStop(el), 'PageDown');
    expect(live()).toBe('April 2024');
  });
});
