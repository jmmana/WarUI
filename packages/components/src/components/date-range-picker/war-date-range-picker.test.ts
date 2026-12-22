import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDateRangePicker } from './war-date-range-picker.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function mount(attributes = '', props: Partial<WarDateRangePicker> = {}) {
  document.body.innerHTML = `<form><war-date-range-picker name="stay" ${attributes}></war-date-range-picker></form>`;
  const element = document.body.querySelector('war-date-range-picker')!;
  Object.assign(element, props);
  await element.updateComplete;
  return element;
}
const query = <T extends Element = HTMLElement>(element: WarDateRangePicker, selector: string) =>
  element.shadowRoot!.querySelector<T & HTMLElement>(selector)!;
const inputs = (element: WarDateRangePicker) => [
  ...element.shadowRoot!.querySelectorAll('input'),
];
async function type(element: WarDateRangePicker, index: number, text: string) {
  const input = inputs(element)[index]!;
  input.value = text;
  input.dispatchEvent(new Event('change'));
  await element.updateComplete;
}
const day = (element: WarDateRangePicker, date: string) => query(element, `[data-date="${date}"]`);
async function open(element: WarDateRangePicker) {
  query(element, '[part=toggle]').click();
  await vi.waitFor(() => expect(query(element, '[data-date]')).toBeTruthy());
  await element.updateComplete;
}
async function click(element: WarDateRangePicker, date: string) {
  day(element, date).click();
  await element.updateComplete;
}

describe('war-date-range-picker', () => {
  it('types start and end and gives the range in both shapes', async () => {
    const element = await mount('lang="es-CO"');
    await type(element, 0, '28/2/2024');
    expect(element.validity.valid).toBe(false);
    expect(element.rangeValue).toEqual({ start: '2024-02-28', end: '' });
    await type(element, 1, '1/3/2024');
    expect(element.value).toBe('2024-02-28/2024-03-01');
    expect(element.validity.valid).toBe(true);
    await type(element, 1, '1/2/2024');
    expect(element.validity.customError).toBe(true);
  });

  it('reads both dates from one field', async () => {
    const element = await mount('single-field lang="en-US"');
    expect(inputs(element)).toHaveLength(1);
    await type(element, 0, '12/30/2024 - 1/2/2025');
    expect(element.value).toBe('2024-12-30/2025-01-02');
    expect(inputs(element)[0]!.value).toBe('12/30/2024 – 01/02/2025');
    await type(element, 0, '12/30/2024');
    expect(element.validity.badInput).toBe(true);
  });

  it('keeps a range set before the element is defined and resets', async () => {
    const element = await mount('value="2024-03-05/2024-03-09"');
    expect(element.rangeValue).toEqual({ start: '2024-03-05', end: '2024-03-09' });
    element.rangeValue = null;
    expect(element.value).toBe('');
    element.formResetCallback();
    expect(element.value).toBe('2024-03-05/2024-03-09');
  });

  it('checks required and the fewest and most days', async () => {
    const element = await mount('required min-days="3" max-days="5"');
    expect(element.validity.valueMissing).toBe(true);
    element.rangeValue = { start: '2024-03-05', end: '2024-03-06' };
    await element.updateComplete;
    expect(element.validity.rangeUnderflow).toBe(true);
    element.rangeValue = { start: '2024-03-05', end: '2024-03-10' };
    await element.updateComplete;
    expect(element.validity.rangeOverflow).toBe(true);
    element.rangeValue = { start: '2024-03-05', end: '2024-03-09' };
    await element.updateComplete;
    expect(element.validity.valid).toBe(true);
  });

  it('chooses two days with a preview, in either order', async () => {
    const element = await mount('value="2024-03-05/2024-03-09" min-days="2" max-days="5"');
    await open(element);
    await click(element, '2024-03-20');
    expect(element.value).toBe('2024-03-05/2024-03-09');
    expect(day(element, '2024-03-30').getAttribute('aria-disabled')).toBe('true');
    day(element, '2024-03-18').dispatchEvent(new Event('pointerenter'));
    await element.updateComplete;
    expect(day(element, '2024-03-19').dataset.mark).toBe('inside');
    expect(query(element, '[part=status]').textContent).toContain('end date');
    await click(element, '2024-03-18');
    expect(element.value).toBe('2024-03-18/2024-03-20');
    expect(element.open).toBe(false);
  });

  it('chooses start and end with the keyboard', async () => {
    const element = await mount('value="2024-12-30/2024-12-30"');
    await open(element);
    const press = async (key: string) => {
      query(element, '[data-date][tabindex="0"]').dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await element.updateComplete;
    };
    await press('Enter');
    await press('ArrowDown');
    expect(day(element, '2025-01-02').dataset.mark).toBe('inside');
    await press('Enter');
    expect(element.value).toBe('2024-12-30/2025-01-06');
  });

  it('offers the presets of the application', async () => {
    const element = await mount('max-days="10"', {
      presets: [
        { label: 'Last 7 days', range: () => ({ start: '2024-03-01', end: '2024-03-07' }) },
        { label: 'Too long', range: { start: '2024-01-01', end: '2024-03-01' } },
      ],
    });
    await open(element);
    const [week, long] = [...element.shadowRoot!.querySelectorAll<HTMLButtonElement>('[part=preset]')];
    expect(long!.disabled).toBe(true);
    week!.click();
    expect(element.value).toBe('2024-03-01/2024-03-07');
  });
});
