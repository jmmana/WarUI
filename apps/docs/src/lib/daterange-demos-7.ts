import type { Feature } from './datetime-feature.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});
const picked = { start: '2024-03-10', end: '2024-03-20' };

export const rangeDemos7: Record<string, Feature> = {
  // ---- A01 selection model ------------------------------------------------
  'DATE-A01-F07': {
    title: 'Re-selection rules after a complete range',
    behaviour:
      'With 10-20 March chosen, click the 22nd. restart begins a new range, nearest-edge moves the closer end, outside-extends moves the end for clicks after the range.',
    props: range({ defaultRangeValue: picked, reselectMode: 'nearest-edge' }),
    setup: (h) => {
      for (const mode of ['restart', 'nearest-edge', 'outside-extends'])
        h.button(`reselectMode = ${mode}`, () => {
          h.el.reselectMode = mode as 'restart';
          h.el.rangeValue = picked;
        });
    },
  },
  'DATE-A01-F10': {
    title: 'Active edge auto-advance policy',
    behaviour:
      'Edit the end date repeatedly: with stay the same edge keeps being edited, with toggle it switches after every click. closeOnComplete closes a popup once both ends exist.',
    props: range({
      defaultRangeValue: picked,
      activeEdgeAdvance: 'stay',
      closeOnComplete: true,
    }),
    setup: (h) => {
      for (const policy of ['toggle', 'stay', 'start-then-end'])
        h.button(`activeEdgeAdvance = ${policy}`, () => {
          h.el.activeEdgeAdvance = policy as 'stay';
        });
    },
  },
  'DATE-A01-F18': {
    title: 'Open-ended range: end only',
    behaviour:
      'Choose the end edge, then click a day: the range is committed with only an end ("up to and including"). allowOpenRange keeps it valid.',
    props: range({ allowOpenStart: true, allowOpenRange: true }),
    setup: (h) => {
      h.button('Edit end first', () => h.el.setActiveEdge('end'));
    },
  },
  'DATE-A01-F19': {
    title: 'Incomplete-range policy on close',
    behaviour:
      'Pick only a start and close the popup. keep leaves it partial, revert restores the previous full range, single-day completes it as a one-day range.',
    props: range({
      display: 'popup',
      defaultRangeValue: picked,
      incompleteOnClose: 'single-day',
    }),
    setup: (h) => {
      for (const policy of ['keep', 'revert', 'single-day'])
        h.button(`incompleteOnClose = ${policy}`, () => {
          h.el.incompleteOnClose = policy as 'keep';
        });
      h.button('Open', () => h.el.show());
    },
  },
};
