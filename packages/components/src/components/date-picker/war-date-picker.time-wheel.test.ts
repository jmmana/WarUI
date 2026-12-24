import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-date-picker.js';
import type { WarDatePicker } from './war-date-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function open(props: Partial<WarDatePicker>) {
  const el = document.createElement('war-date-picker');
  Object.assign(el, {
    mode: 'time',
    hourCycle: 'h23',
    timePresentation: 'wheel',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  el.open = true;
  await vi.waitFor(() =>
    expect(el.shadowRoot!.querySelector('.column[data-wheel]')).not.toBeNull(),
  );
  return el;
}

/** happy-dom lays nothing out: entries of 40px in a wheel of five. */
function handleLayout(column: HTMLElement) {
  Object.defineProperty(column, 'clientHeight', {
    configurable: true,
    value: 200,
  });
  Object.defineProperty(column, 'offsetTop', { configurable: true, value: 0 });
  column.querySelectorAll<HTMLElement>('button').forEach((button, at) => {
    Object.defineProperty(button, 'offsetTop', {
      configurable: true,
      value: 80 + at * 40,
    });
    Object.defineProperty(button, 'offsetHeight', {
      configurable: true,
      value: 40,
    });
  });
}

const getHours = (el: WarDatePicker) =>
  el.shadowRoot!.querySelector<HTMLElement>('.column')!;

/** A finger moves the wheel until `at` is in the middle, and lets go. */
function handleFlick(column: HTMLElement, top: number) {
  handleLayout(column);
  column.dispatchEvent(new Event('touchstart'));
  column.scrollTop = top;
  column.dispatchEvent(new Event('scroll'));
}

const handleChanges = (el: WarDatePicker) => {
  const seen: string[] = [];
  el.addEventListener('war-change', () => seen.push(el.value));
  return seen;
};

describe('DATE-A07-F11 wheel', () => {
  it('keeps the listbox semantics and shows 3, 5 or 7 entries', async () => {
    const el = await open({ wheelVisibleItems: 7 });
    const hours = getHours(el);
    expect(hours.getAttribute('role')).toBe('listbox');
    expect(hours.style.getPropertyValue('--war-time-wheel-items')).toBe('7');
  });

  it('commits once, when it comes to rest, and rests on an entry', async () => {
    const el = await open({ value: '07:00' });
    const seen = handleChanges(el);
    const hours = getHours(el);
    handleFlick(hours, 10 * 40 + 12);
    expect(seen).toHaveLength(0);
    hours.dispatchEvent(new Event('touchend'));
    hours.dispatchEvent(new Event('scrollend'));
    await el.updateComplete;
    expect(seen).toEqual(['10:00']);
  });

  it('commits nothing when it is only placed', async () => {
    const el = await open({});
    const hours = getHours(el);
    handleLayout(hours);
    hours.dispatchEvent(new Event('scrollend'));
    expect(el.value).toBe('');
  });

  it('never rests on a disabled entry', async () => {
    const el = await open({
      value: '07:00',
      disabledTimes: [{ from: '09:00', to: '12:00' }],
    });
    const hours = getHours(el);
    handleFlick(hours, 10 * 40 + 10);
    hours.dispatchEvent(new Event('touchend'));
    hours.dispatchEvent(new Event('scrollend'));
    await el.updateComplete;
    expect(el.value).toBe('12:00');
  });

  it('commits on release when asked', async () => {
    const el = await open({ value: '07:00', wheelCommit: 'release' });
    const hours = getHours(el);
    handleFlick(hours, 9 * 40);
    hours.dispatchEvent(new Event('touchend'));
    await el.updateComplete;
    expect(el.value).toBe('09:00');
  });

  it('moves one entry for each notch of the mouse wheel', async () => {
    const el = await open({ value: '07:00' });
    const hours = getHours(el);
    hours.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 120, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.value).toBe('08:00');
    hours.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -3, deltaMode: 1, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.value).toBe('07:00');
  });

  it('locks on the only entry that is left', async () => {
    const el = await open({
      value: '07:00',
      minTime: '07:00',
      maxTime: '07:59',
    });
    const hours = getHours(el);
    handleFlick(hours, 15 * 40);
    hours.dispatchEvent(new Event('touchend'));
    hours.dispatchEvent(new Event('scrollend'));
    hours.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 120, cancelable: true }),
    );
    await el.updateComplete;
    expect(el.value).toBe('07:00');
  });
});
