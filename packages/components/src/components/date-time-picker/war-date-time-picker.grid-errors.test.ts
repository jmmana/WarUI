import { afterEach, describe, expect, it } from 'vitest';
import './war-date-time-picker.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

async function mount(attributes: Record<string, string>) {
  const element = document.createElement('war-date-time-picker') as WarDateTimePicker;
  element.setAttribute('mode', 'date');
  element.setAttribute('label', 'Date');
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('war-date-time-picker errors and week headers', () => {
  it('DATE-A16-F13 points aria-errormessage at the message only while invalid', async () => {
    const element = await mount({});
    const input = () => element.shadowRoot!.querySelector('input')!;
    expect(input().hasAttribute('aria-errormessage')).toBe(false);
    element.errorMessage = 'Pick a date after today.';
    element.invalid = true;
    await element.updateComplete;
    const id = input().getAttribute('aria-errormessage')!;
    const message = element.shadowRoot!.querySelector(`[id="${id}"]`)!;
    expect(message.textContent).toContain('after today');
    expect(input().getAttribute('aria-describedby')).toContain(id);
  });

  it.each([false, true])(
    'DATE-A16-F04 week numbers are row headers (button: %s)',
    async (selectable) => {
      const element = await mount({ display: 'inline', 'show-week-numbers': '' });
      element.selectWeekOnWeekNumberClick = selectable;
      await element.updateComplete;
      const headers = element.shadowRoot!.querySelectorAll('[role="rowheader"]');
      expect(headers.length).toBeGreaterThan(3);
      expect(
        headers[0]!.querySelector('button') !== null,
      ).toBe(selectable);
    },
  );
});

describe('war-date-time-picker period grid', () => {
  it.each(['month', 'year', 'quarter'])(
    'DATE-A16-F20 the cells of the %s view sit in rows',
    async (mode) => {
      const element = await mount({ mode, display: 'inline' });
      const grid = element.shadowRoot!.querySelector('.cells[role="grid"]')!;
      const rows = [...grid.children];
      expect(rows.every((r) => r.getAttribute('role') === 'row')).toBe(true);
      const cells = grid.querySelectorAll('[role="gridcell"]');
      expect(cells.length).toBeGreaterThan(3);
      expect(rows.length).toBe(Math.ceil(cells.length / 4));
    },
  );
});
