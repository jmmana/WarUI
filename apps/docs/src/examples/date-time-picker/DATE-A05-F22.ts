import {
  check,
  pickerExample,
  select,
  show,
} from '../../lib/datetime-example.js';

const KEYMAP = [
  'Arrows: one cell or one row, on into the next window at an edge',
  'Home / End: first and last cell of the row',
  'PageUp / PageDown: change the window',
  'Ctrl+ArrowUp: one view up',
  'Enter: select, or one view down',
];

export default pickerExample({
  featureId: 'DATE-A05-F22',
  title: 'Keyboard navigation in higher views',
  description:
    'One keymap for the month, quarter, year and decade views; the arrows follow the columns that are drawn.',
  expectedBehavior:
    'Focus moves by cell and by row, Home and End stay in the row, Ctrl+ArrowUp goes one view up.',
  controls: [
    select('startView', 'startView', 'year', ['month', 'year', 'decade']),
    check('legend', 'Keymap legend', true),
  ],
  api: [
    {
      kind: 'Event',
      name: 'war-focused-date-change',
      type: '{ date }',
      description: 'Fires when an arrow moves the focus.',
    },
    {
      kind: 'Event',
      name: 'war-view-change',
      type: '{ view, previousView, reason }',
      description: 'Fires on every view change, also from the keys.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    valueType: 'date',
    ...{ mode: 'date', startView: v.startView },
  }),
  setup(h, v) {
    h.el.show();
    if (v.legend) for (const line of KEYMAP) h.log(line);
    for (const name of ['war-focused-date-change', 'war-view-change'])
      h.el.addEventListener(name, (e) => {
        h.log(`${name} ${show((e as CustomEvent).detail)}`);
      });
  },
});
