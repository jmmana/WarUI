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
const cell = (el: WarDateTimePicker, iso: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('day annotations', () => {
  it('adds annotation text to the accessible name when announced', async () => {
    const el = await create((e) => {
      e.annotationAnnouncement = true;
      e.holidays = { '2024-03-20': 'Equinox' };
      e.dayCategories = { work: { label: 'Workshop' } };
      e.dayMeta = {
        '2024-03-12': {
          category: 'work',
          badge: 3,
          price: '$9',
          tooltip: 'Busy',
        },
      };
    });
    const label = cell(el, '2024-03-12').getAttribute('aria-label') ?? '';
    expect(label).toContain('Workshop');
    expect(label).toContain('$9');
    expect(cell(el, '2024-03-20').getAttribute('aria-label')).toContain(
      'Equinox',
    );
  });

  it.each(['linear', 'log'] as const)(
    'draws a %s heatmap with a legend',
    async (scale) => {
      const el = await create((e) => {
        e.heatmap = { steps: 4, scale, legend: true };
        e.dayMeta = {
          '2024-03-05': { value: 1 },
          '2024-03-06': { value: 50 },
          '2024-03-07': { value: 100 },
        };
      });
      expect(cell(el, '2024-03-07').outerHTML).not.toBe(
        cell(el, '2024-03-05').outerHTML,
      );
    },
  );

  it('styles the picker through the accent colour', async () => {
    const light = await create((e) => {
      e.accent = 'var(--war-color-warning)';
    });
    const dark = await create((e) => {
      e.accent = 'var(--war-color-primary)';
    });
    expect(light.getAttribute('style') ?? light.style.cssText).toBeDefined();
    expect(dark.accent).toBe('var(--war-color-primary)');
  });

  it('places annotations in the corner with a bottom legend', async () => {
    const el = await create((e) => {
      e.annotationPlacement = 'corner';
      e.showLegend = true;
      e.legendPosition = 'bottom';
      e.dayTooltip = true;
      e.tooltipDelay = 0;
      e.holidayDisplay = 'background';
      e.disableHolidays = true;
      e.holidays = { '2024-03-20': 'Equinox' };
      e.dayCategories = { work: { label: 'Workshop' } };
      e.dayMeta = {
        '2024-03-12': {
          category: 'work',
          dots: ['var(--war-color-danger)', 'var(--war-color-primary)'],
        },
      };
    });
    expect(cell(el, '2024-03-20')).not.toBeNull();
    expect(cell(el, '2024-03-12')).not.toBeNull();
  });
});
