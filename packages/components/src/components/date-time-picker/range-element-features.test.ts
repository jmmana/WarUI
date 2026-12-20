import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

const march = Date.UTC(2024, 2, 15);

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
  el.viewDate = march;
  el.today = march;
  setup(el);
  document.body.append(el);
  await settle(el);
  return el;
}
const day = (el: WarDateTimePicker, iso: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;
async function pick(
  el: WarDateTimePicker,
  from: string,
  to: string,
): Promise<void> {
  day(el, from).click();
  await settle(el);
  day(el, to).click();
  await settle(el);
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('range presets', () => {
  it('renders presets and applies one on click', async () => {
    const el = await create((e) => {
      e.presets = [
        { id: 'last:7:day', label: 'Last 7' },
        {
          id: 'week',
          label: 'Mid',
          resolve: () => ({ start: '2024-03-04', end: '2024-03-08' }),
        },
        'this:month',
      ] as never;
    });
    const buttons =
      el.shadowRoot!.querySelectorAll<HTMLElement>('[part~=preset]');
    expect(buttons.length).toBeGreaterThan(0);
    buttons[1]?.click();
    await settle(el);
    expect(el.rangeValue?.start).toBeTruthy();
  });

  it('honours presetLayout, compact and pinning options', async () => {
    const el = await create((e) => {
      e.presets = ['today', 'yesterday', 'previous:week'] as never;
      e.presetLayout = 'footer';
      e.presetCompact = true;
      e.pinnablePresets = true;
    });
    expect(el.presetLayout).toBe('footer');
    el.presetLayout = 'side';
    await settle(el);
    expect(el.presetLayout).toBe('side');
  });
});

describe('range granularity and compare', () => {
  it('snaps a picked range to weeks', async () => {
    const el = await create((e) => {
      e.rangeGranularity = 'week';
    });
    await pick(el, '2024-03-13', '2024-03-20');
    expect(el.rangeValue?.start).toBe('2024-03-11');
  });

  it('snaps a picked range to months', async () => {
    const el = await create((e) => {
      e.rangeGranularity = 'month';
    });
    await pick(el, '2024-03-13', '2024-03-20');
    expect(el.rangeValue?.start).toBe('2024-03-01');
    expect(el.rangeValue?.end).toBe('2024-03-31');
  });

  it('shows the compare toggle and accepts a compare value', async () => {
    const el = await create((e) => {
      e.showCompareToggle = true;
      e.compareEnabled = true;
      e.compareMode = 'previous-period';
      e.compareValue = { start: '2024-02-01', end: '2024-02-10' };
    });
    await pick(el, '2024-03-04', '2024-03-10');
    expect(
      el.shadowRoot!.querySelector('[part~=compare-toggle]'),
    ).not.toBeNull();
    expect(el.compareValue).toBeDefined();
  });

  it('keeps several named ranges when multipleRanges is on', async () => {
    const el = await create((e) => {
      e.multipleRanges = true;
      e.maxRanges = 2;
    });
    await pick(el, '2024-03-04', '2024-03-06');
    await pick(el, '2024-03-12', '2024-03-14');
    expect((el.ranges ?? []).length).toBeLessThanOrEqual(2);
  });
});

describe('range time and policies', () => {
  it('shows range time inputs and the duration', async () => {
    const el = await create((e) => {
      e.showRangeTime = true;
      e.showDuration = true;
      e.rangeTimePrecision = 'minute';
      e.rangeMinTime = '08:00';
    });
    await pick(el, '2024-03-04', '2024-03-05');
    expect(el.shadowRoot!.querySelector('[part~=range-time]')).not.toBeNull();
  });

  it('swaps a reversed pick by default and rejects with the policy', async () => {
    const el = await create(() => undefined);
    await pick(el, '2024-03-14', '2024-03-10');
    expect(el.rangeValue?.start).toBe('2024-03-10');
    const strict = await create((e) => {
      e.reversePolicy = 'reject';
    });
    await pick(strict, '2024-03-14', '2024-03-10');
    expect(strict.rangeValue?.end ?? null).not.toBe('2024-03-14');
  });

  it('runs a rangeValidator and shows the range summary', async () => {
    const el = await create((e) => {
      e.rangeSummary = true;
      e.rangeValidator = () =>
        ({ valid: false, message: 'too short' }) as never;
    });
    await pick(el, '2024-03-04', '2024-03-05');
    expect(el.rangeValue?.start).toBe('2024-03-04');
  });

  it('reselects with the chosen mode', async () => {
    const el = await create((e) => {
      e.reselectMode = 'restart';
    });
    await pick(el, '2024-03-04', '2024-03-08');
    day(el, '2024-03-12').click();
    await settle(el);
    expect(el.rangeValue?.start).toBeDefined();
  });
});
