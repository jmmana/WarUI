// The live examples of the month, quarter, year and decade views (DATE-A05).
import { afterEach, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
warmUpExample(() => open('DATE-A05-F01'));

/** Draws the example with the given controls and waits for its grid. */
async function open(id: string, values: Record<string, unknown> = {}) {
  const module = (await import(`../examples/date-time-picker/${id}.ts`)) as {
    default: Example;
  };
  const target = document.createElement('div');
  document.body.append(target);
  const defaults = Object.fromEntries(
    module.default.controls.map((c) => [c.name, c.default]),
  );
  await module.default.render(target, { ...defaults, ...values });
  const el = target.querySelector<WarDateTimePicker>('war-date-time-picker')!;
  const all = (s: string) => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>(s),
  ];
  await vi.waitFor(
    () => expect(all('[data-cell]')).not.toHaveLength(0),
    10_000,
  );
  return { el, all };
}

test('DATE-A05-F01 the columns, the names and the year follow the controls', async () => {
  const { all } = await open('DATE-A05-F01', {
    monthColumns: '3',
    monthFormat: 'narrow',
    year: '2027',
  });
  expect(all('.cells [role=row]')).toHaveLength(4);
  expect(all('[data-cell]')[2]!.getAttribute('aria-label')).toContain('March');
  expect(all('.cells[role=grid]')[0]!.getAttribute('aria-label')).toContain(
    '2027',
  );
});

test.each(['month', 'year', 'decade'])(
  'DATE-A05-F22 opens in the %s view and Ctrl+ArrowUp goes up',
  async (startView) => {
    const { el, all } = await open('DATE-A05-F22', { startView });
    const views: unknown[] = [];
    el.addEventListener('war-view-change', (e) =>
      views.push((e as CustomEvent).detail),
    );
    all('[data-cell][tabindex="0"]')[0]!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        ctrlKey: true,
        bubbles: true,
        composed: true,
      }),
    );
    // The decade view is the highest one: nothing is above it.
    expect(views).toHaveLength(startView === 'decade' ? 0 : 1);
  },
);

test('DATE-A05-F12 the arrows stop at the bounds and report the window', async () => {
  const { el, all } = await open('DATE-A05-F12', {
    startView: 'month',
    bounds: true,
  });
  const year = new Date().getFullYear();
  const seen: unknown[] = [];
  el.addEventListener('war-navigation', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.navigate('next');
  expect(seen[0]).toMatchObject({ start: `${year + 1}-01-01` });
  await vi.waitFor(() =>
    expect(all('[part=next]')[0]!.getAttribute('aria-disabled')).toBe('true'),
  );
});

test('DATE-A05-F23 the page follows the picker only when told to', async () => {
  const { el } = await open('DATE-A05-F23', { follow: false });
  expect(el.currentView).toBe('month');
  el.setView('year');
  expect(el.currentView).toBe('month');
  el.currentView = 'year';
  expect(el.currentView).toBe('year');
});

test.each([
  ['DATE-A05-F02', { adjacent: false }, 10],
  ['DATE-A05-F03', { format: 'range' }, 12],
  ['DATE-A05-F09', { view: true }, 4],
  ['DATE-A05-F13', {}, 12],
  ['DATE-A05-F14', { size: '20', align: 'centered' }, 20],
])('%s draws its grid from the controls', async (id, values, count) => {
  const { all } = await open(id, values);
  expect(all('[data-cell]')).toHaveLength(count);
});
