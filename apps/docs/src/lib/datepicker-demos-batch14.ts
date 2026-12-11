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
};
