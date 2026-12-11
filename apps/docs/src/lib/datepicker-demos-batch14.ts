import type { Feature } from './datetime-feature.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);

export const batch14Demos: Record<string, Feature> = {
  'DATE-A07-F12': {
    title: 'Clock-face (analog dial) entry',
    behaviour:
      'A circular dial picks the hour first (0-11 outer ring, 12-23 inner ring in 24-hour mode), then the minutes. The hand follows the pointer while dragging, minutes snap to minuteStep and blocked positions are muted.',
    props: {
      mode: 'datetime',
      isoFormat: 'local',
      format: 'yyyy-MM-dd HH:mm',
      display: 'inline',
      timePresentation: 'clock',
      hourCycle: 'h23',
      clockAutoAdvance: true,
      minuteStep: 5,
      defaultValue: '2024-03-15T10:00',
      now,
    },
    setup: (h) => {
      h.el.addEventListener('war-view-change', (e: Event) => {
        h.log(`view ${(e as CustomEvent<{ view: string }>).detail.view}`);
      });
      for (const c of ['h12', 'h23'])
        h.button(c, () => {
          h.el.hourCycle = c;
        });
      h.button('toggle auto-advance', () => {
        h.el.clockAutoAdvance = !h.el.clockAutoAdvance;
      });
    },
  },
  'DATE-A07-F19': {
    title: 'Time range on a single day',
    behaviour:
      'Two linked time columns pick a start and an end. The end cannot precede the start unless allowOvernight is on, and options that would break minDuration or maxDuration are disabled.',
    props: {
      mode: 'time',
      display: 'inline',
      timeRange: true,
      timeRangeValue: { start: '09:00', end: '17:30' },
      minuteStep: 30,
      minDuration: 30,
      now,
    },
    setup: (h) => {
      h.el.addEventListener('war-range-change', (e: Event) => {
        h.log(JSON.stringify((e as CustomEvent).detail));
      });
      h.button('toggle overnight', () => {
        h.el.allowOvernight = !h.el.allowOvernight;
      });
      for (const m of [30, 60, 240])
        h.button(`maxDuration ${m}`, () => {
          h.el.maxDuration = m;
        });
    },
  },
};
