import type { Feature } from './datetime-feature.js';

/** The keyboard model of the time columns. */
export const timeKeyDemos: Record<string, Feature> = {
  'DATE-A06-F16': {
    title: 'Column keyboard navigation',
    behaviour:
      'Each column is one tab stop. Up and Down move one step, PageUp and PageDown five, Home and End go to the ends, Left and Right change column, and typed digits choose a value.',
    props: {
      mode: 'time',
      valueType: 'iso',
      isoFormat: 'local',
      format: 'HH:mm',
      hourCycle: 'h23',
      pageSize: 5,
      defaultValue: '2024-03-15T10:00',
    },
    setup: (h) => {
      h.button('Focus hours', () => {
        h.el.focusColumn('hour');
      });
    },
  },
};
