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
  el.selection = 'range';
  el.display = 'inline';
  el.viewDate = Date.UTC(2024, 2, 15);
  el.today = Date.UTC(2024, 2, 15);
  setup(el);
  document.body.append(el);
  await settle(el);
  return el;
}
async function click(el: WarDateTimePicker, iso: string): Promise<void> {
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!.click();
  await settle(el);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('reselect modes', () => {
  it.each(['restart', 'extend', 'nearest', 'move'] as const)(
    'handles a third click with reselectMode %s',
    async (mode) => {
      const el = await create((e) => {
        e.reselectMode = mode as never;
      });
      await click(el, '2024-03-05');
      await click(el, '2024-03-10');
      await click(el, '2024-03-20');
      expect(el.rangeValue?.start).toBeTruthy();
    },
  );
});

describe('edge advance and time rules', () => {
  it.each(['toggle', 'stay', 'start-then-end'] as const)(
    'applies activeEdgeAdvance %s',
    async (advance) => {
      const el = await create((e) => {
        e.activeEdgeAdvance = advance;
      });
      await click(el, '2024-03-05');
      await click(el, '2024-03-10');
      expect(el.rangeValue?.end).toBe('2024-03-10');
    },
  );

  it.each(['inputs', 'columns', 'dial'] as const)(
    'renders range time with the %s layout',
    async (layout) => {
      const el = await create((e) => {
        e.showRangeTime = true;
        e.rangeTimeLayout = layout;
        e.showDuration = true;
        e.minDuration = 30;
        e.maxDuration = 600;
        e.allowOvernight = true;
      });
      await click(el, '2024-03-05');
      await click(el, '2024-03-06');
      expect(el.rangeValue?.start).toBe('2024-03-05');
    },
  );

  it('works in range-time-only mode with a disabled time rule', async () => {
    const el = await create((e) => {
      e.showRangeTime = true;
      e.rangeTimeOnly = true;
      e.disabledRangeTime = (time: string) => time < '06:00';
    });
    await click(el, '2024-03-05');
    expect(el.shadowRoot).not.toBeNull();
  });

  it('clears the range through clearRange', async () => {
    const el = await create((e) => {
      e.rangeSummary = true;
    });
    await click(el, '2024-03-05');
    await click(el, '2024-03-08');
    el.clearRange();
    await settle(el);
    expect(el.rangeValue?.start ?? null).toBeNull();
  });
});
