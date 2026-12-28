import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    mode: 'date',
    viewDate: Date.UTC(2024, 2, 15, 12),
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const focused = (el: WarDateTimePicker) =>
  el
    .shadowRoot!.querySelector('[data-cell][tabindex="0"]')
    ?.getAttribute('data-day');

afterEach(() => {
  document.body.replaceChildren();
});

describe('viewDate with nothing selected', () => {
  test('a popup opens on it, each time', async () => {
    const el = await mount({});
    for (let round = 0; round < 2; round++) {
      el.show();
      await vi.waitFor(() => expect(focused(el)).toBe('2024-03-15'));
      el.close();
      await el.updateComplete;
    }
  });

  test('a new locale keeps it', async () => {
    const el = await mount({ display: 'inline' });
    el.locale = 'es-ES';
    await vi.waitFor(() => expect(focused(el)).toBe('2024-03-15'));
  });

  test('a selected date still wins', async () => {
    const el = await mount({ defaultValue: '2024-05-02' });
    el.show();
    await vi.waitFor(() => expect(focused(el)).toBe('2024-05-02'));
  });

  test('without viewDate a popup opens on today, as in 2.0.0', async () => {
    vi.setSystemTime(new Date(2024, 6, 9, 12));
    const el = await mount({ viewDate: undefined });
    el.show();
    await vi.waitFor(() => expect(focused(el)).toBe('2024-07-09'));
    vi.useRealTimers();
  });
});
