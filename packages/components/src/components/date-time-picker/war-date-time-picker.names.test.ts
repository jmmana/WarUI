import { afterEach, describe, expect, test } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(
  props: Partial<WarDateTimePicker>,
  attributes: Record<string, string> = {},
) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, { mode: 'date', lang: 'en-US', ...props });
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const query = (el: WarDateTimePicker, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector)!;
const describedBy = (el: WarDateTimePicker, field: Element) =>
  (field.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .map((id) => el.shadowRoot!.getElementById(id)!.textContent.trim());

afterEach(() => {
  document.body.replaceChildren();
});

describe('DATE-A16-F01 name and description', () => {
  test('labelledby wins over aria-label, which wins over label, and there is always a name', async () => {
    const el = await mount({ label: 'Departure date' });
    const name = () => query(el, 'input').getAttribute('aria-label');
    expect(name()).toBe('Departure date');
    el.setAttribute('aria-label', 'Outbound');
    await el.updateComplete;
    expect(name()).toBe('Outbound');
    document.body.insertAdjacentHTML(
      'beforeend',
      '<span id="heading">Flight out</span>',
    );
    el.setAttribute('aria-labelledby', 'heading');
    await el.updateComplete;
    expect(name()).toBe('Flight out');
    expect(
      (await mount({}))
        .shadowRoot!.querySelector('input')!
        .getAttribute('aria-label'),
    ).toBe('Date');
  });

  test("description, format, then the app's own text", async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<p id="rule">No past dates</p>',
    );
    const el = await mount(
      {
        description: 'Outbound flight',
        showFormatHint: true,
        formatHint: 'DD/MM/YYYY',
      },
      { 'aria-describedby': 'rule' },
    );
    expect(describedBy(el, query(el, 'input'))).toEqual([
      'Outbound flight',
      'DD/MM/YYYY',
      'No past dates',
    ]);
  });

  test('required reaches the segments', async () => {
    const el = await mount({ required: true, inputMode: 'segments' });
    const segments = [...el.shadowRoot!.querySelectorAll('[role=spinbutton]')];
    expect(segments.length).toBeGreaterThan(0);
    expect(
      segments.every((s) => s.getAttribute('aria-required') === 'true'),
    ).toBe(true);
  });
});

describe('the combobox of time mode', () => {
  test('has a name and controls an element of the picker', async () => {
    const el = await mount({ mode: 'time' });
    const field = query(el, 'input[role=combobox]');
    expect(field.getAttribute('aria-label')).toBe('Time');
    const controlled = field.getAttribute('aria-controls')!;
    expect(el.shadowRoot!.getElementById(controlled)).not.toBeNull();
  });
});

describe('DATE-A16-F05 day names', () => {
  const day = (el: WarDateTimePicker) =>
    query(el, '[data-day="2024-06-14"]').getAttribute('aria-label');
  const inline = {
    display: 'inline',
    viewDate: Date.UTC(2024, 5, 14, 12),
  } as const;

  test('follow the word order of the locale', async () => {
    expect(day(await mount(inline))).toBe('Friday, June 14, 2024');
    expect(day(await mount({ ...inline, locale: 'es-ES' }))).toBe(
      'viernes, 14 de junio de 2024',
    );
  });

  test('a formatter extends the name; an empty answer keeps it', async () => {
    const el = await mount({
      ...inline,
      dayLabelFormatter: ({ iso, label }) =>
        iso === '2024-06-14' ? `${label}, holiday` : '',
    });
    expect(day(el)).toBe('Friday, June 14, 2024, holiday');
    expect(
      query(el, '[data-day="2024-06-13"]').getAttribute('aria-label'),
    ).toBe('Thursday, June 13, 2024');
  });
});
