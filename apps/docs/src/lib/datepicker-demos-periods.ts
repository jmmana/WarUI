import type { Feature } from './datetime-feature.js';

export const periodDemos: Record<string, Feature> = {
  'DATE-A05-F22': {
    title: 'Multiple periods',
    behaviour:
      'Click months to toggle them; Shift-click fills the months between. The value is a sorted array such as 2024-03.',
    props: {
      mode: 'month',
      periodMultiple: true,
      maxSelections: 6,
      modifierSelection: true,
      defaultValue: undefined,
      viewDate: Date.UTC(2024, 2, 15),
    },
    setup: (h) => {
      h.el.addEventListener('war-dates-change', () => {
        h.log(JSON.stringify(h.el.getSelectedValues()));
      });
      for (const mode of ['week', 'quarter', 'year'] as const)
        h.button(`Pick ${mode}s`, () => {
          h.el.setSelectedDates([]);
          h.el.setMode(mode);
        });
    },
  },
};
