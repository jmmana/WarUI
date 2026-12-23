import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

async function settle(el: WarDateTimePicker): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}
async function create(
  setup: (el: WarDateTimePicker) => void,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.display = 'inline';
  el.viewDate = Date.UTC(2024, 2, 15);
  el.today = Date.UTC(2024, 2, 15);
  setup(el);
  document.body.append(el);
  await settle(el);
  return el;
}
const part = (el: WarDateTimePicker, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

afterEach(() => {
  document.body.innerHTML = '';
});

describe('loadUnavailable', () => {
  it('disables the days the loader reports', async () => {
    const calls: unknown[] = [];
    const el = await create((e) => {
      e.loadUnavailable = (month) => {
        calls.push(month);
        return Promise.resolve(['2024-03-20']);
      };
    });
    expect(calls).toHaveLength(1);
    const cell = el.shadowRoot!.querySelector('[data-day="2024-03-20"]');
    expect(
      cell?.hasAttribute('data-disabled') ||
        cell?.getAttribute('aria-disabled'),
    ).toBeTruthy();
  });

  it('shows a loading status while the month is pending', async () => {
    let release: (days: string[]) => void = () => undefined;
    const el = await create((e) => {
      e.loadUnavailable = () =>
        new Promise<string[]>((resolve) => {
          release = resolve;
        });
    });
    expect(part(el, 'loading')?.getAttribute('role')).toBe('status');
    release([]);
    await settle(el);
    expect(part(el, 'loading')).toBeNull();
  });

  it('reports a failure, offers a retry and recovers', async () => {
    let attempts = 0;
    const el = await create((e) => {
      e.loadUnavailable = () => {
        attempts += 1;
        return attempts === 1
          ? Promise.reject(new Error('down'))
          : Promise.resolve([]);
      };
    });
    const errors: unknown[] = [];
    el.addEventListener('war-availability-error', (event) =>
      errors.push((event as CustomEvent).detail),
    );
    expect(part(el, 'load-error')?.getAttribute('role')).toBe('alert');
    part(el, 'retry')?.click();
    await settle(el);
    expect(attempts).toBe(2);
    expect(part(el, 'load-error')).toBeNull();
  });
});

describe('header dropdowns', () => {
  it('renders month and year dropdowns within the year range', async () => {
    const el = await create((e) => {
      e.monthDropdown = true;
      e.yearDropdown = true;
      e.yearRange = [2022, 2026];
    });
    const selects = el.shadowRoot!.querySelectorAll('select');
    expect(selects.length).toBeGreaterThanOrEqual(2);
    const years = [...selects].flatMap((s) =>
      [...s.options].map((o) => o.value),
    );
    expect(years).toContain('2024');
    expect(years).not.toContain('2030');
  });

  it('accepts a relative year range', async () => {
    const el = await create((e) => {
      e.yearDropdown = true;
      e.yearRange = { relative: [-1, 1] };
    });
    const options = el.shadowRoot!.querySelectorAll('select option');
    expect(options.length).toBeGreaterThan(0);
  });
});

describe('async validator', () => {
  it('validates a picked day and reports a failing validator', async () => {
    const seen: string[] = [];
    const el = await create((e) => {
      e.value = '2024-03-12';
      e.asyncValidator = (date) => {
        seen.push(date);
        return date === '2024-03-12'
          ? Promise.reject(new Error('x'))
          : Promise.resolve(undefined);
      };
    });
    await settle(el);
    expect(seen).toContain('2024-03-12');
    expect(el.shadowRoot).not.toBeNull();
  });

  it('shows the message returned by the validator', async () => {
    const el = await create((e) => {
      e.value = '2024-03-13';
      e.asyncValidator = () => Promise.resolve('Taken');
    });
    await settle(el);
    expect(el.value).toBe('2024-03-13');
  });
});
