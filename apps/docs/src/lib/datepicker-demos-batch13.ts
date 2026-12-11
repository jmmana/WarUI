import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch13Demos: Record<string, Feature> = {
  'DATE-A11-F15': {
    title: 'Week selection with disabled dates',
    behaviour:
      'weekSelectionPolicy decides what happens when a week holds a disabled day: include selects all seven, clamp reports only the enabled days, reject refuses the click and announces why.',
    props: {
      ...base,
      mode: 'week',
      weekSelectionPolicy: 'reject',
      disabledDates: ['2024-03-20'],
    },
    setup: (h) => {
      h.el.addEventListener('war-week-select', (e: Event) => {
        const d = (e as CustomEvent).detail as {
          rejected: boolean;
          dates: Date[];
          reason?: string;
        };
        h.log(
          `${d.rejected ? 'rejected ' + d.reason : 'ok'} ${d.dates.length} days`,
        );
      });
      for (const p of ['include', 'clamp', 'reject'])
        h.button(p, () => {
          h.el.weekSelectionPolicy = p;
        });
    },
  },
  'DATE-A11-F16': {
    title: 'Keyboard navigation for week cells',
    behaviour:
      'With selectable week numbers, ArrowLeft from the first day moves to the week cell, Up and Down move between weeks (crossing months), Right or Home returns to the row, End goes to its last day.',
    props: {
      ...base,
      showWeekNumbers: true,
      selectWeekOnWeekNumberClick: true,
    },
  },
};
