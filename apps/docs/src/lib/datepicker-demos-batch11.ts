import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch11Demos: Record<string, Feature> = {
  'DATE-A10-F20': {
    title: 'State styling via CSS parts',
    behaviour:
      'Days expose day-selected, day-today, day-disabled, day-outside, day-weekend and day-holiday parts, so page CSS can style each state with ::part().',
    props: {
      ...base,
      highlightWeekends: true,
      disabledDates: ['2024-03-20'],
      holidays: [{ date: '2024-03-29', name: 'Good Friday' }],
    },
  },
  'DATE-A14-F13': {
    title: 'Copy and paste with bidi control characters',
    behaviour:
      'Direction marks in pasted text are stripped before parsing; with copyWithBidiMarks, copied text is wrapped in an isolate so it keeps its order elsewhere.',
    props: {
      ...base,
      display: 'popup',
      showInput: true,
      locale: 'ar',
      directionSource: 'locale',
      copyWithBidiMarks: true,
    },
  },
  'DATE-A14-F22': {
    title: 'Direction-aware transitions and reduced motion',
    behaviour:
      'With transition="slide" the grid slides in from the side that matches the reading direction; prefers-reduced-motion turns it off.',
    props: { ...base, transition: 'slide' },
  },
};
