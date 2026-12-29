/** DATE-A14-F08 and F09: the drawn range and its preview. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

beforeEach(() => vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2024, 2, 15, 10) }));
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

async function create(props: Record<string, unknown>) {
  const el = new WarDateTimePicker();
  Object.assign(el, { mode: 'date', selection: 'range', display: 'inline', ...props });
  const seen: unknown[] = [];
  el.addEventListener('war-range-preview', (event) => seen.push((event as CustomEvent).detail));
  document.body.append(el);
  await vi.waitFor(() => expect(getDay(el, '13')).not.toBeNull());
  return { el, seen };
}

const getDay = (el: WarDateTimePicker, day: string) => el.shadowRoot!.querySelector<HTMLElement>(`[data-day="2024-03-${day}"]`)!;
const getCap = (el: WarDateTimePicker, day: string) => getDay(el, day).getAttribute('data-cap');

describe('the caps of a range', () => {
  it('marks one day as having both, and nothing on a forward range', async () => {
    const one = await create({ defaultRangeValue: { start: '2024-03-13', end: '2024-03-13' } });
    expect(getCap(one.el, '13')).toBe('single');
    one.el.remove();
    const two = await create({ defaultRangeValue: { start: '2024-03-11', end: '2024-03-14' } });
    expect([getCap(two.el, '11'), getCap(two.el, '14')]).toEqual([null, null]);
  });
});

describe('war-range-preview', () => {
  it('gives the two days in calendar order and null when the preview ends', async () => {
    const { el, seen } = await create({ defaultRangeValue: { start: '2024-03-13', end: '' } });
    await new Promise((resolve) => setTimeout(resolve, 30));
    getDay(el, '15').dispatchEvent(new MouseEvent('mouseenter'));
    await vi.waitFor(() => expect(seen.at(-1)).toEqual({ start: '2024-03-13', end: '2024-03-15' }));
    getDay(el, '11').dispatchEvent(new MouseEvent('mouseenter'));
    await vi.waitFor(() => expect(seen.at(-1)).toEqual({ start: '2024-03-11', end: '2024-03-13' }));
    expect(getCap(el, '13')).toBe('backward');
    getDay(el, '11').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }));
    await vi.waitFor(() => expect(seen.at(-1)).toBeNull());
    expect(el.shadowRoot!.querySelector('[data-preview]')).toBeNull();
  });

  it('does not preview on focus with showKeyboardPreview false', async () => {
    const { el, seen } = await create({ defaultRangeValue: { start: '2024-03-13', end: '' }, showKeyboardPreview: false });
    getDay(el, '15').focus();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('[data-preview]')).toBeNull();
    expect(seen.filter(Boolean)).toEqual([]);
  });
});
